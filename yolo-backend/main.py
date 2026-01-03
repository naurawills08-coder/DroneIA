# =========================================================
# 0. IMPORTS
# =========================================================
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms
from ultralytics import YOLO
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import io, base64
import warnings
import traceback

# Supprimer l'avertissement PyTorch pour torch.load
warnings.filterwarnings("ignore", message=".*weights_only.*", category=FutureWarning)

# =========================================================
# 1. DEVICE
# =========================================================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# =========================================================
# 2. FASTAPI + CORS
# =========================================================
app = FastAPI()
origins = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================================================
# 3. TRANSFORM CNN
# =========================================================
transform_plant = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

transform_insecte = transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

# =========================================================
# 4. CNN MODEL
# =========================================================
class SimpleCNN(nn.Module):
    def __init__(self, num_classes, img_size):
        super().__init__()
        self.conv1 = nn.Conv2d(3, 32, 3, padding=1)
        self.conv2 = nn.Conv2d(32, 64, 3, padding=1)
        self.conv3 = nn.Conv2d(64, 128, 3, padding=1)
        self.pool = nn.MaxPool2d(2,2)
        self.dropout = nn.Dropout(0.25)

        with torch.no_grad():
            x = torch.zeros(1, 3, img_size, img_size)
            x = self.pool(F.relu(self.conv1(x)))
            x = self.pool(F.relu(self.conv2(x)))
            x = self.pool(F.relu(self.conv3(x)))
            self.flatten_dim = x.view(1, -1).shape[1]

        self.fc1 = nn.Linear(self.flatten_dim, 512)
        self.fc2 = nn.Linear(512, num_classes)

    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = self.pool(F.relu(self.conv3(x)))
        x = x.view(x.size(0), -1)
        x = self.dropout(F.relu(self.fc1(x)))
        return self.fc2(x)

# =========================================================
# 5. LOAD MODELS
# =========================================================
print("🔹 Chargement modèles plantes...")
yolo_plante_primary = YOLO("plante.pt")
yolo_plante_secondary = YOLO("fruitdetection.pt")
checkpoint_plant = torch.load("plantvillage_cnn38.pt", map_location=device, weights_only=True)
cnn_plante = SimpleCNN(len(checkpoint_plant["classes"]), 128)
cnn_plante.load_state_dict(checkpoint_plant["model_state_dict"])
cnn_plante.to(device).eval()
classes_plante = checkpoint_plant["classes"]

print("🔹 Chargement modèles insectes...")
PRIMARY_INSECT_MODEL = "bestinsecte.pt"
SECONDARY_INSECT_MODEL = "insecte_10epochs.pt"
# CLASSIF_MODEL_PATH = "insect_cnn.pt" # Not used for prediction logic below in this version
yolo_insecte_primary = YOLO(PRIMARY_INSECT_MODEL)
yolo_insecte_secondary = YOLO(SECONDARY_INSECT_MODEL)

# =========================================================
# 6. REQUEST SCHEMA
# =========================================================
class ImageRequest(BaseModel):
    image: str

# =========================================================
# 7. PREDICT ENDPOINTS
# =========================================================
@app.post("/predict")  # plantes
async def predict_plante(request: ImageRequest):
    img_bytes = base64.b64decode(request.image.split(",")[-1])
    img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    np_img = np.array(img)
    
    # 1. Try Primary Model
    results = yolo_plante_primary(np_img)
    
    # Check if anything detected
    nothing_detected = True
    for result in results:
            if result.boxes is not None and len(result.boxes) > 0:
                nothing_detected = False
                break
    
    # 2. Fallback to Secondary Model if nothing detected
    if nothing_detected:
        print("⚠️ Aucune plante détectée avec le modèle principal. Essai avec le modèle secondaire...")
        results = yolo_plante_secondary(np_img)

    annotated = img.copy()
    draw = ImageDraw.Draw(annotated)
    try: font = ImageFont.truetype("arial.ttf", 16)
    except: font = ImageFont.load_default()
    detected_objects = []

    for result in results:
        if result.boxes is None: continue
        boxes = result.boxes.xyxy.cpu().numpy()
        for box in boxes:
            x1, y1, x2, y2 = map(int, box)
            crop = img.crop((x1,y1,x2,y2))
            tensor = transform_plant(crop).unsqueeze(0).to(device)
            with torch.no_grad():
                outputs = cnn_plante(tensor)
                probs = F.softmax(outputs, dim=1)
                idx = probs.argmax(dim=1).item()
                confidence = probs[0,idx].item()
            predicted_class = classes_plante[idx]
            final_label = "SAINE" if predicted_class.lower().endswith("healthy") else "MALADE"
            color = "green" if final_label=="SAINE" else "red"
            draw.rectangle([x1,y1,x2,y2], outline=color, width=3)
            draw.text((x1,y1-15), final_label, fill=color, font=font)
            detected_objects.append({"label": final_label, "disease_class": predicted_class, "confidence": float(confidence), "box":{"x":x1,"y":y1,"width":x2-x1,"height":y2-y1}})
    buffer = io.BytesIO()
    annotated.save(buffer, format="PNG")
    img_base64 = base64.b64encode(buffer.getvalue()).decode()
    return {"detectedObjects": detected_objects, "annotatedImage": f"data:image/png;base64,{img_base64}"}

@app.post("/predict_insecte")  # insectes
async def predict_insecte(request: ImageRequest):
    try:
        img_bytes = base64.b64decode(request.image.split(",")[-1])
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        
        # 1. Try Primary Model
        results = yolo_insecte_primary(np.array(img))
        
        # Check if anything detected
        nothing_detected = True
        for result in results:
             if result.boxes is not None and len(result.boxes) > 0:
                 nothing_detected = False
                 break
        
        # 2. Fallback to Secondary Model if nothing detected
        if nothing_detected:
            print("⚠️ Aucun insecte détecté avec le modèle principal. Essai avec le modèle secondaire...")
            results = yolo_insecte_secondary(np.array(img))

        annotated = img.copy()
        draw = ImageDraw.Draw(annotated)
        # Use a larger font for better visibility
        try:
            font = ImageFont.truetype("arial.ttf", 36) # Increased from default/16
        except IOError:
            # Fallback to a larger default if Arial not found
            try:
                 font = ImageFont.load_default().font_variant(size=24)
            except:
                 font = ImageFont.load_default()
    
        detected_objects = []
    
        for result in results:
            if result.boxes is None: continue
            boxes = result.boxes.xyxy.cpu().numpy()
            cls_ids = result.boxes.cls.cpu().numpy()
            confs = result.boxes.conf.cpu().numpy()
            
            for box, cls_id, conf in zip(boxes, cls_ids, confs):
                x1, y1, x2, y2 = map(int, box)
                
                # Draw thicker rectangle
                draw.rectangle([x1, y1, x2, y2], outline="red", width=5)
                
                # Use YOLO class name directly
                class_name = result.names[int(cls_id)]
                
                # Draw text with background for readability
                text_bbox = draw.textbbox((x1, y1 - 40), class_name, font=font)
                draw.rectangle(text_bbox, fill="red")
                draw.text((x1, y1 - 40), class_name, fill="white", font=font)
                
                detected_objects.append({"class": class_name, "confidence": float(conf), "box":{"x":x1,"y":y1,"width":x2-x1,"height":y2-y1}})
        buffer = io.BytesIO()
        annotated.save(buffer, format="PNG")
        return {"detectedObjects": detected_objects, "annotatedImage":"data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode()}
    except Exception as e:
        print(traceback.format_exc())
        return {"error": str(e), "traceback": traceback.format_exc()}

# =========================================================
# 8. RUN SERVER
# =========================================================
if __name__ == "__main__":
    import uvicorn
    print("🚀 Serveur combiné démarré → http://localhost:5000/docs")
    uvicorn.run(app, host="0.0.0.0", port=5000)

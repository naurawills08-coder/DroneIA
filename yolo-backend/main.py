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

# =========================================================
# 1. CONFIG
# =========================================================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

YOLO_MODEL_PATH = "plante.pt"
CLASSIF_MODEL_PATH = "plantvillage_cnn38.pt"
IMG_SIZE = 128

# =========================================================
# 2. FASTAPI + CORS
# =========================================================
app = FastAPI()

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000"
]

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
transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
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
        self.pool = nn.MaxPool2d(2, 2)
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
print("🔹 Chargement YOLO...")
yolo_model = YOLO(YOLO_MODEL_PATH)

print("🔹 Chargement CNN...")
checkpoint = torch.load(CLASSIF_MODEL_PATH, map_location=device)
classes = checkpoint["classes"]

cnn_model = SimpleCNN(len(classes), IMG_SIZE)
cnn_model.load_state_dict(checkpoint["model_state_dict"])
cnn_model.to(device)
cnn_model.eval()

# =========================================================
# 6. REQUEST SCHEMA
# =========================================================
class ImageRequest(BaseModel):
    image: str  # base64

# =========================================================
# 7. PREDICT ENDPOINT
# =========================================================
@app.post("/predict")
async def predict(request: ImageRequest):
    try:
        # ---------- Decode image ----------
        img_bytes = base64.b64decode(request.image.split(",")[-1])
        img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
        np_img = np.array(img)

        # ---------- YOLO ----------
        results = yolo_model(np_img)

        annotated = img.copy()
        draw = ImageDraw.Draw(annotated)

        try:
            font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()

        detected_objects = []

        # ---------- LOOP ON ALL BOXES ----------
        for result in results:
            if result.boxes is None:
                continue

            boxes = result.boxes.xyxy.cpu().numpy()
            confs = result.boxes.conf.cpu().numpy()

            for box, yolo_conf in zip(boxes, confs):
                x1, y1, x2, y2 = map(int, box)

                # Crop leaf
                crop = img.crop((x1, y1, x2, y2))
                crop_tensor = transform(crop).unsqueeze(0).to(device)

                # CNN prediction
                with torch.no_grad():
                    outputs = cnn_model(crop_tensor)
                    probs = F.softmax(outputs, dim=1)
                    idx = probs.argmax(dim=1).item()
                    confidence = probs[0, idx].item()

                predicted_class = classes[idx]

                # RULE
                if predicted_class.lower().endswith("healthy"):
                    final_label = "SAINE"
                    color = "green"
                else:
                    final_label = "MALADE"
                    color = "red"

                # Draw
                draw.rectangle([x1, y1, x2, y2], outline=color, width=3)
                draw.text((x1, y1 - 15), final_label, fill=color, font=font)

                detected_objects.append({
                    "label": final_label,
                    "disease_class": predicted_class,
                    "confidence": float(confidence),
                    "box": {
                        "x": x1,
                        "y": y1,
                        "width": x2 - x1,
                        "height": y2 - y1
                    }
                })

        # ---------- Encode image ----------
        buffer = io.BytesIO()
        annotated.save(buffer, format="PNG")
        img_base64 = base64.b64encode(buffer.getvalue()).decode()

        return {
            "detectedObjects": detected_objects,
            "annotatedImage": f"data:image/png;base64,{img_base64}"
        }

    except Exception as e:
        return {"error": str(e)}

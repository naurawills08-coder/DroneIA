// src/lib/models/yoloModel.ts

export interface YoloObject {
  label: string;
  confidence: number; // valeur entre 0 et 1
  box: {
    x: number;      // coordonnée X (0-100 pour % ou 0-1 pour ratio)
    y: number;      // coordonnée Y
    width: number;  // largeur de la boîte
    height: number; // hauteur de la boîte
  };
}

export interface YoloResult {
  detectedObjects: YoloObject[];
  annotatedImage?: string; // base64 ou URL
}

/**
 * runYoloPrediction : appelle le serveur Python YOLO
 * @param imageBase64 - image encodée en base64
 * @returns YoloResult
 */
export async function runYoloPrediction(imageBase64: string): Promise<YoloResult> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout

    const response = await fetch("http://localhost:5000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: imageBase64 }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Erreur serveur YOLO : ${response.status} ${response.statusText}`);
    }

    const data: YoloResult = await response.json();

    // Toujours renvoyer un objet conforme
    if (!data.detectedObjects || !Array.isArray(data.detectedObjects)) {
      return { detectedObjects: [] };
    }

    return data;
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.error("runYoloPrediction error: Timeout dépassé (>60s)");
    } else {
      console.error("runYoloPrediction error:", error);
    }
    return { detectedObjects: [] };
  }
}

import { connectDB } from "@/lib/db";
import Prediction from "@/lib/models/Prediction";
import { getDataFromToken } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

// Fetch weather data from our weather API
async function fetchWeather(lat: number, lng: number): Promise<{
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    description: string;
} | null> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const response = await fetch(`${baseUrl}/api/weather?lat=${lat}&lng=${lng}`);
        const data = await response.json();
        if (data.success) {
            return {
                temperature: data.data.temperature,
                humidity: data.data.humidity,
                windSpeed: data.data.windSpeed,
                windDirection: data.data.windDirection,
                description: data.data.description
            };
        }
        return null;
    } catch (error) {
        console.error("Failed to fetch weather:", error);
        return null;
    }
}

// Generate random affected zones for critical predictions
function generateAffectedZones(count: number): { x: number; y: number; radius: number }[] {
    const zones = [];
    for (let i = 0; i < count; i++) {
        zones.push({
            x: Math.floor(Math.random() * 80) + 10, // 10-90% of image width
            y: Math.floor(Math.random() * 80) + 10, // 10-90% of image height
            radius: Math.floor(Math.random() * 15) + 5 // 5-20% radius
        });
    }
    return zones;
}

export async function POST(request: NextRequest) {
    try {
        const userId = getDataFromToken(request);
        await connectDB();

        const reqBody = await request.json();
        const { image, region, location, diseaseSuspected, analysisType = "plantes" } = reqBody;

        // Fetch real weather data for the prediction location
        const weather = location ? await fetchWeather(location.lat, location.lng) : null;

        // Choose the right backend server based on analysis type
        const backendUrl = analysisType === "insectes"
            ? "http://localhost:5000/predict_insecte"  // Insect server (same port)
            : "http://localhost:5000/predict";        // Plant server

        try {
            // Call the appropriate backend server
            const backendResponse = await fetch(backendUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ image }),
            });

            if (!backendResponse.ok) {
                throw new Error(`Backend server error: ${backendResponse.status}`);
            }

            const backendData = await backendResponse.json();

            if (backendData.error) {
                console.error("Backend returned error:", backendData.error);
                throw new Error(backendData.error);
            }

            console.log(`Backend (${backendUrl}) response:`, JSON.stringify(backendData).substring(0, 200) + "...");

            // Process backend results
            const detectedObjects = backendData.detectedObjects || [];
            console.log("Detected objects count:", detectedObjects.length);
            const hasDetections = detectedObjects.length > 0;

            // Generate analysis results based on backend data and analysis type
            let detectedDisease = "Aucune";
            let confidence = 95;
            let severity = "Nulle";
            let status = "Sain";
            let affectedSurface = 0;
            let affectedZones: { x: number; y: number; radius: number }[] = [];

            if (hasDetections) {
                if (analysisType === "insectes") {
                    // For insects, any detection is a problem
                    // Find the object with the highest confidence
                    const bestDetection = detectedObjects.reduce((prev: any, current: any) =>
                        (prev.confidence > current.confidence) ? prev : current
                    );

                    detectedDisease = bestDetection.class || "Insectes détectés";
                    confidence = Math.max(...detectedObjects.map((obj: any) => obj.confidence * 100));
                    severity = detectedObjects.length > 3 ? "Élevée" : detectedObjects.length > 1 ? "Modérée" : "Légère";
                    status = "Critique";
                    affectedSurface = Math.min(detectedObjects.length * 5, 25);
                    affectedZones = [];
                } else {
                    // For plants, check if any detections are "MALADE"
                    const maladeObjects = detectedObjects.filter((obj: any) => obj.label === "MALADE");
                    if (maladeObjects.length > 0) {
                        const bestMaladeDetection = maladeObjects.reduce((prev: any, current: any) =>
                            (prev.confidence > current.confidence) ? prev : current
                        );

                        detectedDisease = bestMaladeDetection.disease_class || "Maladie détectée";
                        confidence = Math.max(...maladeObjects.map((obj: any) => obj.confidence * 100));
                        severity = maladeObjects.length > 2 ? "Élevée" : maladeObjects.length > 1 ? "Modérée" : "Légère";
                        status = "Critique";
                        affectedSurface = Math.min(maladeObjects.length * 8, 30);
                        affectedZones = [];
                    }
                }
            }

            else {
                // If no detections from backend, we DO NOT generate fake data anymore.
                // We return a clean "Healthy/Safe" state.
                detectedDisease = "Aucune anomalie";
                confidence = 100;
                severity = "Nulle";
                status = "Sain";
                affectedSurface = 0;
                affectedZones = [];
            }

            const newPrediction = new Prediction({
                userId,
                image,
                yoloImage: backendData.annotatedImage,
                region,
                location,
                diseaseSuspected,
                analysisType,
                result: {
                    disease: detectedDisease,
                    confidence: confidence,
                    severity: severity,
                    status: status,
                    affectedSurface: affectedSurface,
                    affectedZones: affectedZones,
                    weather: weather,
                    detectedObjects: detectedObjects
                }
            });

            const savedPrediction = await newPrediction.save();

            return NextResponse.json({
                success: true,
                message: "Analyse successful",
                id: savedPrediction._id,
                data: savedPrediction
            });

        } catch (error: any) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}


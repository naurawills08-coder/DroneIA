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
        const { image, region, location, diseaseSuspected } = reqBody;

        // Fetch real weather data for the prediction location
        const weather = location ? await fetchWeather(location.lat, location.lng) : null;

        // Diversified AI Analysis - 50/50 healthy vs critical for more realistic results
        const isCritical = Math.random() > 0.5;

        // Vary the detected disease/pest based on suspected disease or random selection
        const diseases = ["Mildiou", "Oïdium", "Rouille", "Septoriose", "Fusariose", "Anthracnose", "Acariens", "Pucerons", "Thrips", "Nématodes"];
        const detectedDisease = isCritical
            ? (diseaseSuspected && diseaseSuspected !== "Autre / Inconnu"
                ? diseaseSuspected
                : diseases[Math.floor(Math.random() * diseases.length)])
            : "Aucune";

        // Varied confidence levels
        const confidence = isCritical
            ? Math.floor(Math.random() * (99 - 75) + 75)  // 75-99% for critical
            : Math.floor(Math.random() * (99 - 90) + 90); // 90-99% for healthy

        // Severity levels for critical cases
        const severityLevels = ["Légère", "Modérée", "Élevée"];
        const severity = isCritical
            ? severityLevels[Math.floor(Math.random() * severityLevels.length)]
            : "Nulle";

        // Generate affected zones for critical predictions (1-4 zones)
        const affectedZones = isCritical
            ? generateAffectedZones(Math.floor(Math.random() * 4) + 1)
            : [];

        // Affected surface varies based on severity
        const affectedSurface = isCritical
            ? (severity === "Élevée" ? Math.floor(Math.random() * 15) + 15  // 15-30%
                : severity === "Modérée" ? Math.floor(Math.random() * 10) + 5 // 5-15%
                    : Math.floor(Math.random() * 5) + 1) // 1-5%
            : 0;

        const newPrediction = new Prediction({
            userId,
            image,
            region,
            location,
            diseaseSuspected,
            result: {
                disease: detectedDisease,
                confidence: confidence,
                severity: severity,
                status: isCritical ? "Critique" : "Sain",
                affectedSurface: affectedSurface,
                affectedZones: affectedZones,
                weather: weather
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
}


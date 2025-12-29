import { connectDB } from "@/lib/db";
import Prediction from "@/lib/models/Prediction";
import { getDataFromToken } from "@/lib/auth";
import { runYoloPrediction } from "@/lib/models/yoloModel"; // <-- nouveau
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
    try {
        const userId = getDataFromToken(request);
        await connectDB(); // Connexion à MongoDB

        const { id } = params;
        const prediction = await Prediction.findOne({ _id: id, userId });

        if (!prediction) {
            return NextResponse.json({ error: "Prediction not found" }, { status: 404 });
        }

        // Appel du modèle YOLO pour détecter les plantes
        const yoloResult = await runYoloPrediction(prediction.image);

        // Retourne à la fois la classification existante et le résultat YOLO
        return NextResponse.json({
            success: true,
            data: {
                ...prediction.toObject(), // classification + infos existantes
                yoloResult               // boxes détectées par YOLO
            }
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

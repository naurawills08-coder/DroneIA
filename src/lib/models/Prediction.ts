import mongoose, { Schema, Document } from "mongoose";

export interface IPrediction extends Document {
    userId: mongoose.Types.ObjectId;
    image: string; // Base64
    region: string;
    location: {
        lat: number;
        lng: number;
    };
    diseaseSuspected?: string;
    result: {
        disease: string;
        confidence: number;
        severity: string;
        status: string;
        affectedSurface?: number;
        affectedZones?: { x: number; y: number; radius: number }[];
        weather?: {
            temperature: number;
            humidity: number;
            windSpeed: number;
            windDirection: string;
            description: string;
        };
    };
    createdAt: Date;
}

const PredictionSchema = new Schema<IPrediction>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    image: { type: String, required: true },
    region: { type: String, required: true },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    diseaseSuspected: { type: String },
    result: {
        disease: { type: String, required: true },
        confidence: { type: Number, required: true },
        severity: { type: String, required: true },
        status: { type: String, required: true },
        affectedSurface: { type: Number },
        affectedZones: [{
            x: { type: Number },
            y: { type: Number },
            radius: { type: Number }
        }],
        weather: {
            temperature: { type: Number },
            humidity: { type: Number },
            windSpeed: { type: Number },
            windDirection: { type: String },
            description: { type: String }
        }
    },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Prediction || mongoose.model<IPrediction>("Prediction", PredictionSchema);


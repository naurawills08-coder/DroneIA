import mongoose, { Schema, Document } from 'mongoose';

export interface IPrediction extends Document {
    userId: string;
    image: string;
    yoloImage?: string;
    region: string;
    location: {
        lat: number;
        lng: number;
    };
    diseaseSuspected: string;
    analysisType: string;
    result: {
        disease: string;
        confidence: number;
        severity: string;
        status: string;
        affectedSurface: number;
        affectedZones: { x: number; y: number; radius: number }[];
        detectedObjects: any[];
        weather: {
            temperature: number;
            humidity: number;
            windSpeed: number;
            windDirection: string;
            description: string;
        };
    };
    createdAt: Date;
}

const PredictionSchema: Schema = new Schema({
    userId: { type: String, required: true },
    image: { type: String, required: true },
    yoloImage: { type: String },
    region: { type: String, required: true },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    diseaseSuspected: { type: String },
    analysisType: { type: String, default: 'plantes' },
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
        detectedObjects: [{ type: Schema.Types.Mixed }],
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

export default mongoose.models.Prediction || mongoose.model<IPrediction>('Prediction', PredictionSchema);

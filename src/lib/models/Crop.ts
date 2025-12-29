import mongoose, { Schema, model, models } from "mongoose";

const CropSchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    category: {
        type: String,
        required: true,
    },
    diseases: {
        type: [String],
        default: [],
    },
});

const Crop = models.Crop || model("Crop", CropSchema);

export default Crop;

import { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  email: { type: String, required: true },
  password: { type: String, required: true },
  firstName: { type: String },
  lastName: { type: String },
  phone: { type: String },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  plantTypes: [{ type: String }],
  profileImage: { type: String }, // Base64 or URL
  totalSurface: { type: Number }, // in Hectares
  soilType: { type: String } // e.g. "Argileux", "Sableux"
});

// Prevent Mongoose overwrite warning in development
if (process.env.NODE_ENV !== "production") {
  delete models.User;
}

export default models.User || model("User", UserSchema);

import mongoose from "mongoose";

const resetTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    resetToken: { type: resetTokenSchema, default: null },
    phone: { type: String, default: "" },
    profilePictureUrl: { type: String, default: "" },
    medicalInfo: {
      bloodGroup: { type: String, default: "" },
      allergies: { type: String, default: "" },
      conditions: { type: String, default: "" },
      medications: { type: String, default: "" },
      notes: { type: String, default: "" },
    },
    emergencyContacts: [
      {
        name: { type: String, required: true, trim: true, maxlength: 120 },
        relation: { type: String, required: true, trim: true, maxlength: 80 },
        phone: { type: String, required: true, trim: true, maxlength: 30 },
      },
    ],
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);

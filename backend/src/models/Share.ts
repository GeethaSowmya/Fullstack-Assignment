import mongoose from "mongoose";
 const ShareSchema = new mongoose.Schema(
  {
    shareId: { type: String, required: true, unique: true },
    targetType: { type: String, enum: ["folder", "file"], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
 );
 export const Share = mongoose.model("Share", ShareSchema);
 import mongoose from "mongoose";
 const FileItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    folderId: { type: mongoose.Schema.Types.ObjectId, ref: "Folder", required: true },
    url: { type: String, default: "https://example.com/dummy.pdf" }
  },
  { timestamps: true }
 );
 export const FileItem = mongoose.model("FileItem", FileItemSchema);
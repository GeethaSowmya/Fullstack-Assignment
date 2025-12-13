 import { Router } from "express";
 import { Share } from "../models/Share";
 import { Folder } from "../models/Folder";
 import { FileItem } from "../models/FileItem";
 export const publicRouter = Router();
 publicRouter.get("/:shareId", async (req, res) => {
  const share = await Share.findOne({ shareId: req.params.shareId });
  if (!share) return res.status(404).json({ message: "Share not found" });
  if (share.targetType === "file") {
    const file = await FileItem.findById(share.targetId);
    if (!file) return res.status(404).json({ message: "File not found" });
    return res.json({ type: "file", file });
  }
  const folder = await Folder.findById(share.targetId);
  if (!folder) return res.status(404).json({ message: "Folder not found" });
  const childFolders = await Folder.find({ parentId: folder._id }).sort({ createdAt: -1 });
  const files = await FileItem.find({ folderId: folder._id }).sort({ createdAt: -1 });
  return res.json({ type: "folder", folder, childFolders, files });
 });
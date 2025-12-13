 import { Router } from "express";
 import { FileItem } from "../models/FileItem";
 import { requireAuth } from "../middleware/auth";
export const filesRouter = Router();
 filesRouter.get("/by-folder/:folderId", requireAuth, async (req, res) => {
  const files = await FileItem.find({ folderId: req.params.folderId }).sort({ createdAt: -1 });
  res.json(files);
 });
 filesRouter.post("/", requireAuth, async (req, res) => {
  const { name, folderId, url } = req.body;
  const created = await FileItem.create({ name, folderId, url });
  res.status(201).json(created);
 });
 filesRouter.patch("/:id", requireAuth, async (req, res) => {
  const updated = await FileItem.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true });
  if (!updated) return res.status(404).json({ message: "File not found" });
  res.json(updated);
 });
 filesRouter.delete("/:id", requireAuth, async (req, res) => {
  await FileItem.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
 });
 import { Router } from "express";
 import { Folder } from "../models/Folder";
 import { requireAuth } from "../middleware/auth";
 export const foldersRouter = Router();
 foldersRouter.get("/root", requireAuth, async (_req, res) => {
  const roots = await Folder.find({ parentId: null }).sort({ createdAt: -1 });
  res.json(roots);
 });
 foldersRouter.get("/:id", requireAuth, async (req, res) => {
  const folder = await Folder.findById(req.params.id);
  if (!folder) return res.status(404).json({ message: "Folder not found" });
  const children = await Folder.find({ parentId: folder._id }).sort({ createdAt: -1 });
  res.json({ folder, children });
 });
 foldersRouter.post("/", requireAuth, async (req, res) => {
  const { name, parentId } = req.body;
  const created = await Folder.create({ name, parentId: parentId || null });
  res.status(201).json(created);
 });
 foldersRouter.patch("/:id", requireAuth, async (req, res) => {
  const updated = await Folder.findByIdAndUpdate(req.params.id, { name: req.body.name }, { new: true });
  if (!updated) return res.status(404).json({ message: "Folder not found" });
  res.json(updated);
 });
 foldersRouter.delete("/:id", requireAuth, async (req, res) => {
  await Folder.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
 });
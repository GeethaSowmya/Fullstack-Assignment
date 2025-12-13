import { Router } from "express";
import { randomBytes } from "crypto";
import { Share } from "../models/Share";
import { requireAuth } from "../middleware/auth";

export const sharesRouter = Router();

sharesRouter.post("/", requireAuth, async (req: any, res) => {
  const { targetType, targetId } = req.body;

  const shareId = randomBytes(8).toString("hex");

  const share = await Share.create({
    shareId,
    targetType,
    targetId,
    createdBy: req.userId, // FIXED
  });

  res.status(201).json({ shareId });
});

sharesRouter.delete("/:shareId", requireAuth, async (req, res) => {
  await Share.deleteOne({ shareId: req.params.shareId });
  res.json({ ok: true });
});

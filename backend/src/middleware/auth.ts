 import { Request, Response, NextFunction } from "express";
 import jwt from "jsonwebtoken";
 export type AuthRequest = Request & { userId?: string };
 export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ message: "No token" });
  try {
    const token = auth.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev") as { sub: string };
    req.userId = decoded.sub;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
 }
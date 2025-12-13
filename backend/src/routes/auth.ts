import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const secret = process.env.JWT_SECRET || "dev";

  const token = jwt.sign(
  { sub: user.id } as jwt.JwtPayload,
  (process.env.JWT_SECRET || "dev") as jwt.Secret,
  { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") } as jwt.SignOptions
);


  res.json({ token });
});

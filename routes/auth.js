import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import mongoose from "mongoose";
import User from "../models/user.js";

const router = Router();

function ensureDb(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected' });
  }
  return null;
}

/* ================= REGISTER ================= */
router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    // DB check
    const dbErr = ensureDb(req, res);
    if (dbErr) return dbErr;

    try {
      const { name, email, password } = req.body;
      console.log('Register attempt for:', email, 'name:', name ? name : '<no-name>');

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashed = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password: hashed,
      });

      console.log('User created:', user._id.toString(), user.email);
      res.status(201).json({ success: true });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ message: "Server error", detail: err.message });
    }
  }
);

/* ================= LOGIN ================= */
router.post(
  "/login",
  [
    body("email").isEmail(),
    body("password").notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ message: "Invalid credentials" });

    // DB check
    const dbErr = ensureDb(req, res);
    if (dbErr) return dbErr;

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email });
      if (!user)
        return res.status(400).json({ message: "Invalid credentials" });

      const ok = await bcrypt.compare(password, user.password);
      if (!ok)
        return res.status(400).json({ message: "Invalid credentials" });

      if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET not set');
        return res.status(500).json({ message: 'Server misconfigured: JWT_SECRET not set' });
      }

      const token = jwt.sign(
        { sub: user._id },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({ token });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ message: 'Server error', detail: err.message });
    }
  }
);

export default router;

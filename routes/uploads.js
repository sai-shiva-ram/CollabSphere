// routes/uploads.js (ESM)
import { Router } from "express";
import multer from "multer";
import path from "path";
import Project from "../models/project.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Storage config
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Upload file and attach to project
router.post("/project/:id", requireAuth, upload.single("file"), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const fileData = {
      name: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
    };

    project.files.push(fileData);
    await project.save();

    res.json(fileData);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "File upload failed" });
  }
});

export default router;

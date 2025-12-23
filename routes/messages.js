// routes/messages.js
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Message from "../models/message.js";

const router = Router();

// Get project messages
router.get("/:projectId", requireAuth, async (req, res) => {
  const messages = await Message.find({ project: req.params.projectId })
    .populate("sender", "name")
    .sort({ createdAt: 1 });

  res.json(messages);
});

export default router;

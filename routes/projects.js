// routes/projects.js (ESM)
import { Router } from "express";
import Project from "../models/project.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

/* =====================================================
   CREATE PROJECT (OWNER IS ADMIN MEMBER)
===================================================== */
router.post("/", requireAuth, async (req, res) => {
  const project = await Project.create({
    title: req.body.title,
    description: req.body.description,
    requiredSkills: (req.body.requiredSkills || []).map(s => s.toLowerCase()),
    techStack: req.body.techStack || [],
    createdBy: req.user.id,
    members: [
      { user: req.user.id, role: "admin" } // ✅ owner is member
    ]
  });

  res.status(201).json(project);
});

/* =====================================================
   LIST PROJECTS + SKILL MATCH
===================================================== */
router.get("/", async (req, res) => {
  const { q, skills } = req.query;
  const filter = {};

  if (q) filter.title = { $regex: q, $options: "i" };

  if (skills) {
    const skillArr = skills
      .split(",")
      .map(s => s.trim().toLowerCase())
      .filter(Boolean);

    if (skillArr.length) {
      filter.requiredSkills = { $in: skillArr };
    }
  }

  const projects = await Project.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  res.json(projects);
});

/* =====================================================
   GET SINGLE PROJECT (JOIN REQUEST LOGIC FIXED)
===================================================== */
router.get("/:id", requireAuth, async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate("members.user", "name email")
    .populate("joinRequests.user", "name email")
    .lean();

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  const me = String(req.user.id);

  const isOwner = String(project.createdBy) === me;

  const isMember =
    isOwner ||
    project.members.some(m => String(m.user?._id || m.user) === me);

  const hasRequested =
    project.joinRequests.some(j => String(j.user?._id || j.user) === me);

  res.json({
    ...project,
    me,
    isOwner,
    isMember,
    hasRequested
  });
});

/* =====================================================
   SEND JOIN REQUEST
===================================================== */
router.post("/:id/join", requireAuth, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Not found" });

  const me = String(req.user.id);

  if (String(project.createdBy) === me) {
    return res.status(400).json({ message: "Owner cannot join own project" });
  }

  if (project.members.some(m => String(m.user) === me)) {
    return res.status(400).json({ message: "Already a member" });
  }

  if (project.joinRequests.some(r => String(r.user) === me)) {
    return res.status(400).json({ message: "Already requested" });
  }

  project.joinRequests.push({
    user: me,
    message: req.body.message || ""
  });

  await project.save();
  res.json({ success: true });
});

/* =====================================================
   APPROVE JOIN REQUEST (OWNER ONLY)
===================================================== */
router.post("/:id/join/:requestId/approve", requireAuth, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Not found" });

  if (String(project.createdBy) !== String(req.user.id)) {
    return res.status(403).json({ message: "Only owner can approve" });
  }

  const request = project.joinRequests.id(req.params.requestId);
  if (!request) return res.status(400).json({ message: "Request not found" });

  project.members.push({
    user: request.user,
    role: "contributor"
  });

  request.deleteOne();
  await project.save();

  res.json({ success: true });
});

/* =====================================================
   REJECT JOIN REQUEST (OWNER ONLY)
===================================================== */
router.post("/:id/join/:requestId/reject", requireAuth, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Not found" });

  if (String(project.createdBy) !== String(req.user.id)) {
    return res.status(403).json({ message: "Only owner can reject" });
  }

  const request = project.joinRequests.id(req.params.requestId);
  if (!request) return res.status(400).json({ message: "Request not found" });

  request.deleteOne();
  await project.save();

  res.json({ success: true });
});

/* =====================================================
   UPDATE PROJECT (OWNER ONLY)
===================================================== */
router.patch("/:id", requireAuth, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Not found" });

  if (String(project.createdBy) !== String(req.user.id)) {
    return res.status(403).json({ message: "Not allowed" });
  }

  const { title, description, requiredSkills, techStack } = req.body;

  if (title !== undefined) project.title = title;
  if (description !== undefined) project.description = description;
  if (requiredSkills !== undefined) project.requiredSkills = requiredSkills;
  if (techStack !== undefined) project.techStack = techStack;

  await project.save();
  res.json(project);
});

/* =====================================================
   DELETE PROJECT (OWNER ONLY)
===================================================== */
router.delete("/:id", requireAuth, async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Not found" });

  if (String(project.createdBy) !== String(req.user.id)) {
    return res.status(403).json({ message: "Not allowed" });
  }

  await project.deleteOne();
  res.json({ success: true });
});

export default router;

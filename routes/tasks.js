// routes/tasks.js (ESM)
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import Task from '../models/Task.js';

const router = Router();

// Create task
router.post('/', requireAuth, async (req, res) => {
  const { title, description, projectId, assignedTo, dueDate } = req.body;
  if (!title || !projectId) return res.status(400).json({ message: 'title and projectId are required' });
  const task = await Task.create({ title, description, projectId, assignedTo, dueDate });
  res.status(201).json(task);
});

// Update task status / assignee
router.patch('/:id', requireAuth, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  const { status, assignedTo } = req.body;
  if (status) task.status = status;
  if (assignedTo) task.assignedTo = assignedTo;
  await task.save();
  res.json(task);
});

// Get tasks for a project
router.get('/project/:projectId', requireAuth, async (req, res) => {
  const tasks = await Task.find({ projectId: req.params.projectId }).sort({ createdAt: -1 });
  res.json(tasks);
});

export default router;

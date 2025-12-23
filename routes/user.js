// routes/user.js (ESM)
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import User from '../models/user.js';

const router = Router();

router.get('/me', requireAuth, async (req, res) => {
  const u = await User.findById(req.user.id).select('-password');
  res.json(u);
});

router.patch('/me', requireAuth, async (req, res) => {
  const { name, bio, skills, github, linkedin } = req.body;
  const updated = await User
    .findByIdAndUpdate(
      req.user.id,
      { name, bio, skills, github, linkedin },
      { new: true }
    )
    .select('-password');

  res.json(updated);
});

export default router;

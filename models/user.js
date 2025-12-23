// models/user.js (ESM)
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    bio: { type: String, default: '' },
    skills: [{ type: String, index: true }],
    github: { type: String, default: '' },
    linkedin: { type: String, default: '' }
  },
  { timestamps: true }
);

// prevent OverwriteModelError in watch mode
export default mongoose.models.User || mongoose.model('User', userSchema);

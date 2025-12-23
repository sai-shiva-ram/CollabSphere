// models/project.js (ESM)
import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['TODO', 'IN_PROGRESS', 'DONE'], default: 'TODO' },
    dueDate: Date
  },
  { timestamps: true }
);

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['admin', 'contributor', 'viewer'], default: 'contributor' }
  },
  { _id: false }
);

const joinRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: String,
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    requiredSkills: [String],
    techStack: [String],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [memberSchema],
    tasks: [taskSchema],
    screenshots: [String],


    // Join approvals
    joinRequests: [joinRequestSchema],

    isCompleted: { type: Boolean, default: false },
    portfolio: {
      slug: String,
      problemStatement: String,
      githubRepo: String,
      screenshots: [String]
    },
    files: [
  {
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }
],

  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model('Project', projectSchema);

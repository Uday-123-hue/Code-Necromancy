import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  techStack: { type: [String], default: [] },
  reasonAbandoned: { type: String },
  driveFileId: { type: String, required: true },
  driveFileUrl: { type: String, required: true },
  originalFileName: { type: String, required: true },
  uploadedBy: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    github: { type: String },
    linkedin: { type: String }
  },
  downloads: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Check if model already exists to prevent overwrite
const Project = mongoose.models.Project || mongoose.model('Project', ProjectSchema);

export default Project;
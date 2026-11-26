import mongoose from 'mongoose';

export const WORK_STATUSES = ['planning', 'in_progress', 'researching', 'testing', 'completed', 'on_hold'];

const currentWorkSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, maxlength: 2000, default: '' },
    status: { type: String, enum: WORK_STATUSES, default: 'in_progress' },
    progress: { type: Number, min: 0, max: 100, default: null }, // only shown when the admin provides it
    technologies: { type: [String], default: [] },
    startDate: { type: Date, default: null },
    projectUrl: { type: String, default: '' },
    thumbnail: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);
currentWorkSchema.index({ isVisible: 1, displayOrder: 1 });

export default mongoose.models.CurrentWork || mongoose.model('CurrentWork', currentWorkSchema);

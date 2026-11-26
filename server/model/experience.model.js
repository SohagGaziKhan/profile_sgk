import mongoose from 'mongoose';

export const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'freelance', 'internship', 'volunteer'];

const experienceSchema = new mongoose.Schema(
  {
    jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES, default: 'full_time' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    description: { type: String, maxlength: 5000, default: '' },
    technologies: { type: [String], default: [] },
    companyLogo: { type: String, default: '' },
    responsibilities: { type: [String], default: [] },
    achievements: { type: [String], default: [] },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

experienceSchema.index({ isVisible: 1, startDate: -1 });

export default mongoose.models.Experience || mongoose.model('Experience', experienceSchema);

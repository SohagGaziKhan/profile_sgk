import mongoose from 'mongoose';

export const ACADEMIC_STATUS = ['completed', 'ongoing', 'paused', 'discontinued'];

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 160 },
    degree: { type: String, required: true, trim: true, maxlength: 160 },
    subject: { type: String, trim: true, maxlength: 160, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    institutionLogo: { type: String, default: '' },
    description: { type: String, maxlength: 3000, default: '' },
    startYear: { type: Number, required: true, min: 1950, max: 2100 },
    endYear: { type: Number, min: 1950, max: 2100, default: null },
    academicStatus: { type: String, enum: ACADEMIC_STATUS, default: 'completed' },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

educationSchema.index({ isVisible: 1, startYear: -1 });

export default mongoose.models.Education || mongoose.model('Education', educationSchema);

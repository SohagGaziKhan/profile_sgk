import mongoose from 'mongoose';

export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, trim: true, maxlength: 80, default: 'General' },
    description: { type: String, maxlength: 1000, default: '' },
    // Never defaulted: proficiency/level are only ever set explicitly by the admin.
    proficiency: { type: Number, min: 0, max: 100, default: null },
    experienceLevel: { type: String, enum: [...EXPERIENCE_LEVELS, null], default: null },
    technologies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Technology' }],
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

skillSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
skillSchema.index({ isVisible: 1, category: 1, displayOrder: 1 });
skillSchema.index({ technologies: 1 });

export default mongoose.models.Skill || mongoose.model('Skill', skillSchema);

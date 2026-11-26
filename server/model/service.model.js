import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, trim: true, maxlength: 80, default: 'General' },
    shortDescription: { type: String, required: true, maxlength: 500 },
    fullDescription: { type: String, maxlength: 50000, default: '' },
    icon: { type: String, trim: true, maxlength: 80, default: '' },
    deliverables: { type: [String], default: [] },
    isVisible: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

serviceSchema.index({ isVisible: 1, displayOrder: 1 });

export default mongoose.models.Service || mongoose.model('Service', serviceSchema);

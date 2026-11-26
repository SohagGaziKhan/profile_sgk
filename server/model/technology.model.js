import mongoose from 'mongoose';

const technologySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    icon: { type: String, trim: true, maxlength: 500, default: '' }, // icon key or media URL
    category: { type: String, trim: true, maxlength: 80, default: 'General' },
    description: { type: String, maxlength: 1000, default: '' },
    documentationUrl: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

technologySchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
technologySchema.index({ isVisible: 1, category: 1, displayOrder: 1 });

export default mongoose.models.Technology || mongoose.model('Technology', technologySchema);

import mongoose from 'mongoose';

const seoSchema = new mongoose.Schema(
  {
    scope: { type: String, enum: ['global', 'page'], required: true },
    pageKey: { type: String, default: 'global', trim: true, maxlength: 40 },
    config: { type: mongoose.Schema.Types.Mixed, required: true }, // validated by seo.validator
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true },
);

seoSchema.index({ scope: 1, pageKey: 1 }, { unique: true });

export default mongoose.models.Seo || mongoose.model('Seo', seoSchema);

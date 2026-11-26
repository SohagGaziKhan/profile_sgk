import mongoose from 'mongoose';

const research = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    abstract: { type: String, required: true, maxlength: 3000 },
    description: { type: String, maxlength: 50000, default: '' }, // sanitized HTML
    category: { type: String, trim: true, maxlength: 80, default: 'General' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    documents: {
      type: [new mongoose.Schema({ title: { type: String, required: true, maxlength: 160 }, url: { type: String, required: true } }, { _id: false })],
      default: [],
    },
    references: {
      type: [new mongoose.Schema({ citation: { type: String, required: true, maxlength: 1000 }, url: { type: String, default: '' } }, { _id: false })],
      default: [],
    },
    relatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    displayOrder: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

research.index({ status: 1, publishedAt: -1 });
research.index({ category: 1 });

export default mongoose.models.Research || mongoose.model('Research', research);

import mongoose from 'mongoose';

export const CONTENT_STATUS = ['draft', 'published', 'archived'];

const imageSchema = new mongoose.Schema({ url: { type: String, required: true }, alt: { type: String, maxlength: 200, default: '' } }, { _id: false });

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, maxlength: 400 },
    fullDescription: { type: String, maxlength: 50000, default: '' }, // sanitized HTML
    featuredImage: { type: String, default: '' },
    gallery: { type: [imageSchema], default: [] },
    category: { type: String, trim: true, maxlength: 80, default: 'General' },
    technologies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Technology' }],
    features: { type: [String], default: [] },
    architecture: { type: String, maxlength: 20000, default: '' },
    challenges: { type: String, maxlength: 20000, default: '' },
    solutions: { type: String, maxlength: 20000, default: '' },
    problemStatement: { type: String, maxlength: 20000, default: '' },
    developmentProcess: { type: String, maxlength: 20000, default: '' },
    lessonsLearned: { type: String, maxlength: 20000, default: '' },
    relatedProjects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Project' }],
    securityImplementation: { type: String, maxlength: 20000, default: '' },
    // Three independent URL fields. They are validated separately and never aliased.
    githubUrl: { type: String, default: '' },
    liveDemoUrl: { type: String, default: '' },
    supportUrl: { type: String, default: '' },
    documentationUrl: { type: String, default: '' },
    status: { type: String, enum: CONTENT_STATUS, default: 'draft', index: true },
    projectStatus: { type: String, enum: ['', 'planning', 'in_progress', 'testing', 'completed', 'on_hold'], default: '' },
    isFeatured: { type: Boolean, default: false },
    seo: {
      title: { type: String, maxlength: 70, default: '' },
      description: { type: String, maxlength: 200, default: '' },
      ogImage: { type: String, default: '' },
    },
    displayOrder: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, publishedAt: -1 });
projectSchema.index({ status: 1, isFeatured: 1, displayOrder: 1 });
projectSchema.index({ category: 1 });
projectSchema.index({ technologies: 1 });

export default mongoose.models.Project || mongoose.model('Project', projectSchema);

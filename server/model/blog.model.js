import mongoose from 'mongoose';

export const BLOG_STATUS = ['draft', 'scheduled', 'published'];
export const CONTENT_FORMATS = ['html', 'blocks'];

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    shortDescription: { type: String, required: true, maxlength: 500 },
    contentFormat: { type: String, enum: CONTENT_FORMATS, default: 'html' },
    // Sanitized HTML string, or a validated array of blocks. Never raw client input.
    content: { type: mongoose.Schema.Types.Mixed, required: true },
    plainText: { type: String, select: false, default: '' }, // derived, for search and reading time
    subtitle: { type: String, maxlength: 300, default: '' },
    featuredImage: { type: String, default: '' },
    images: { type: [new mongoose.Schema({ url: { type: String, required: true }, alt: { type: String, maxlength: 250, default: '' }, caption: { type: String, maxlength: 500, default: '' } }, { _id: false })], default: [] },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: { type: [String], default: [] },
    seoTitle: { type: String, maxlength: 70, default: '' },
    seoDescription: { type: String, maxlength: 200, default: '' },
    ogImage: { type: String, default: '' },
    readingTime: { type: Number, default: 1 },
    status: { type: String, enum: BLOG_STATUS, default: 'draft' },
    isFeatured: { type: Boolean, default: false },
    scheduledAt: { type: Date, default: null },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ status: 1, scheduledAt: 1 }); // scheduler lookup
blogSchema.index({ status: 1, category: 1, publishedAt: -1 });
blogSchema.index({ status: 1, tags: 1, publishedAt: -1 });
blogSchema.index({ status: 1, isFeatured: 1, publishedAt: -1 });

export default mongoose.models.Blog || mongoose.model('Blog', blogSchema);

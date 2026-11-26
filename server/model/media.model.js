import mongoose from 'mongoose';

export const MEDIA_KINDS = ['image', 'document', 'resume'];

const mediaSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: MEDIA_KINDS, required: true, index: true },
    originalName: { type: String, maxlength: 200, default: '' },
    storageKey: { type: String, required: true, unique: true },
    driver: { type: String, enum: ['local', 's3'], required: true },
    url: { type: String, required: true, index: true },
    mimeType: { type: String, required: true },
    extension: { type: String, required: true },
    size: { type: Number, required: true },
    checksum: { type: String, required: true },
    width: { type: Number },
    height: { type: Number },
    altText: { type: String, maxlength: 250, default: '' },
    title: { type: String, maxlength: 160, default: '' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  },
  { timestamps: true },
);

mediaSchema.index({ createdAt: -1 });

export default mongoose.models.Media || mongoose.model('Media', mediaSchema);

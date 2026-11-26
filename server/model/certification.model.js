import mongoose from 'mongoose';

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, required: true, trim: true, maxlength: 160 },
    issueDate: { type: Date, required: true },
    expiryDate: { type: Date, default: null },
    description: { type: String, maxlength: 2000, default: '' },
    credentialId: { type: String, trim: true, maxlength: 120, default: '' },
    verificationUrl: { type: String, default: '' },
    certificateImage: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);

certificationSchema.index({ isVisible: 1, issueDate: -1 });

export default mongoose.models.Certification || mongoose.model('Certification', certificationSchema);

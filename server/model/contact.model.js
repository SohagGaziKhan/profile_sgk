import mongoose from 'mongoose';
import config from '../config/app.config.js';

export const MESSAGE_STATUS = ['new', 'read', 'replied', 'archived', 'spam'];

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    subject: { type: String, trim: true, maxlength: 200, default: '' },
    message: { type: String, required: true, maxlength: 5000 },
    status: { type: String, enum: MESSAGE_STATUS, default: 'new', index: true },
    ipHash: { type: String, select: false }, // keyed hash; raw IPs are never stored
    userAgent: { type: String, maxlength: 200, select: false },
    spamReason: { type: String, maxlength: 100, select: false },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

contactSchema.index({ createdAt: -1 });
if (config.retention.contactDays > 0) {
  contactSchema.index({ createdAt: 1 }, { expireAfterSeconds: config.retention.contactDays * 86400 });
}

export default mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactSchema);

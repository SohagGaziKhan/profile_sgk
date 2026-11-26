import mongoose from 'mongoose';

export const SOCIAL_LINK_PLATFORMS = ['github', 'linkedin', 'facebook', 'instagram', 'youtube', 'twitter', 'medium', 'devto', 'stackoverflow', 'website', 'other'];

const socialLinkSchema = new mongoose.Schema(
  {
    platform: { type: String, enum: SOCIAL_LINK_PLATFORMS, required: true },
    label: { type: String, trim: true, maxlength: 60, default: '' },
    url: { type: String, required: true },
    username: { type: String, trim: true, maxlength: 80, default: '' },
    icon: { type: String, trim: true, maxlength: 40, default: '' },
    displayOrder: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true },
);
socialLinkSchema.index({ isVisible: 1, displayOrder: 1 });

export default mongoose.models.SocialLink || mongoose.model('SocialLink', socialLinkSchema);

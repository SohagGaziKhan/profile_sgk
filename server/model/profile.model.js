import mongoose from 'mongoose';

export const SOCIAL_PLATFORMS = ['github', 'linkedin', 'twitter', 'facebook', 'instagram', 'youtube', 'medium', 'devto', 'stackoverflow', 'website', 'other'];
export const PROFESSIONAL_STATUSES = ['available', 'open_to_opportunities', 'freelancing', 'employed', 'not_available'];

const profileSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true }, // singleton
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    headline: { type: String, trim: true, maxlength: 200, default: '' },
    biography: { type: String, maxlength: 10000, default: '' },
    introduction: { type: String, maxlength: 2000, default: '' },
    profileImage: { type: String, default: '' },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
    showEmail: { type: Boolean, default: true },
    showPhone: { type: Boolean, default: false }, // phone is private unless explicitly published
    socialLinks: {
      type: [new mongoose.Schema({ platform: { type: String, enum: SOCIAL_PLATFORMS, required: true }, url: { type: String, required: true }, label: { type: String, maxlength: 60 } }, { _id: false })],
      default: [],
    },
    resumeUrl: { type: String, default: '' },
    professionalStatus: { type: String, enum: [...PROFESSIONAL_STATUSES, ''], default: '' },
    whatsapp: { type: String, trim: true, maxlength: 30, default: '' },
    showWhatsapp: { type: Boolean, default: true },
    githubUsername: { type: String, trim: true, maxlength: 39, default: '' },
    identities: { type: [String], default: [] }, // rotating professional identities shown in the hero
    careerInterests: { type: String, maxlength: 3000, default: '' },
    technicalBackground: { type: String, maxlength: 3000, default: '' },
    developmentPhilosophy: { type: String, maxlength: 3000, default: '' },
    currentFocus: { type: String, maxlength: 2000, default: '' },
    professionalGoals: { type: String, maxlength: 2000, default: '' },
  },
  { timestamps: true },
);

export default mongoose.models.Profile || mongoose.model('Profile', profileSchema);

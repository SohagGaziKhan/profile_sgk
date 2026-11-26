import Profile from '../model/profile.model.js';
import { ApiError } from '../utils/ApiError.util.js';

const toPublic = (p) => {
  const out = {
    fullName: p.fullName, headline: p.headline, biography: p.biography, introduction: p.introduction,
    profileImage: p.profileImage, location: p.location, socialLinks: p.socialLinks,
    resumeUrl: p.resumeUrl, professionalStatus: p.professionalStatus, updatedAt: p.updatedAt,
    githubUsername: p.githubUsername, identities: p.identities,
    careerInterests: p.careerInterests, technicalBackground: p.technicalBackground,
    developmentPhilosophy: p.developmentPhilosophy, currentFocus: p.currentFocus, professionalGoals: p.professionalGoals,
  };
  if (p.showWhatsapp && p.whatsapp) out.whatsapp = p.whatsapp;
  if (p.showEmail && p.email) out.email = p.email;
  if (p.showPhone && p.phone) out.phone = p.phone; // phone is private unless explicitly published
  return out;
};

export async function getPublic() {
  const p = await Profile.findOne({ key: 'main' }).lean();
  if (!p) throw ApiError.notFound('Profile has not been set up yet');
  return toPublic(p);
}

export async function getAdmin() {
  const p = await Profile.findOne({ key: 'main' }).lean();
  if (!p) throw ApiError.notFound('Profile has not been set up yet');
  return p;
}

export async function create(data) {
  if (await Profile.exists({ key: 'main' })) throw ApiError.conflict('Profile already exists; use PUT to update it');
  return Profile.create(data);
}

export async function update(data) {
  const doc = await Profile.findOne({ key: 'main' });
  if (!doc) throw ApiError.notFound('Profile has not been set up yet; create it first');
  doc.set(data);
  await doc.save();
  return doc;
}

export async function remove() {
  const doc = await Profile.findOneAndDelete({ key: 'main' });
  if (!doc) throw ApiError.notFound('Profile has not been set up yet');
  return doc;
}

import { useEffect, useState } from 'react';
import { announceContentUpdated, requestApi, resolveAssetUrl } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import AdminField, { inputClass } from './AdminField.jsx';
import SaveStatus from './SaveStatus.jsx';

const blankProfile = {
  fullName: '', headline: '', biography: '', introduction: '', profileImage: '', location: '',
  email: '', phone: '', showEmail: true, showPhone: false, socialLinks: [], resumeUrl: '',
  professionalStatus: '', whatsapp: '', showWhatsapp: true, githubUsername: '', identities: [],
  currentFocus: '', careerInterests: '', technicalBackground: '', developmentPhilosophy: '', professionalGoals: '',
};
const profileMissing = (error = '') => error.toLowerCase().includes('profile has not been set up');

function socialLinksText(links = []) {
  return links.map(({ platform, url, label = '' }) => `${platform}|${url}|${label}`).join('\n');
}

function parseSocialLinks(value) {
  return value.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const [platform, url, label = ''] = line.split('|').map((part) => part.trim());
    if (!platform || !url) throw new Error('Each social link must use platform|URL|label format.');
    return { platform, url, ...(label ? { label } : {}) };
  });
}

function ResumeUpload({ value, onUploaded, onError }) {
  const [busy, setBusy] = useState(false);
  async function upload(file) {
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const { data } = await requestApi('media/resume', { method: 'POST', body });
      onUploaded(data.media?.url || '');
    } catch (error) { onError(error.message); } finally { setBusy(false); }
  }
  return (
    <label className="block text-sm text-muted md:col-span-2">Resume (PDF){value && <span className="ml-2 text-xs text-flame">current: {value.split('/').pop()}</span>}
      <input type="file" accept="application/pdf" className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-ember file:px-3 file:py-2 file:text-xs file:font-bold file:text-ink`} onChange={(e) => upload(e.target.files?.[0])} />
      {busy && <span className="mt-2 block text-xs text-flame">Uploading resume…</span>}
    </label>
  );
}

export default function ProfileSettings() {
  const resource = useApiResource('profile/admin');
  const [form, setForm] = useState(blankProfile);
  const [socials, setSocials] = useState('');
  const [notice, setNotice] = useState({ message: '', error: false });
  const [uploading, setUploading] = useState(false);
  const [identitiesText, setIdentitiesText] = useState('');

  useEffect(() => {
    if (resource.data) {
      setForm({ ...blankProfile, ...resource.data });
      setSocials(socialLinksText(resource.data.socialLinks));
      setIdentitiesText((resource.data.identities || []).join('\n'));
    }
  }, [resource.data]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function uploadPhoto(file) {
    if (!file) return;
    setUploading(true);
    setNotice({ message: '', error: false });
    try {
      const payload = new FormData();
      payload.append('file', file);
      payload.append('kind', 'image');
      payload.append('altText', `${form.fullName || 'Profile'} photo`);
      const { data } = await requestApi('media/upload', { method: 'POST', body: payload });
      update('profileImage', data.url);
      setNotice({ message: 'Photo uploaded. Save your profile to publish it.', error: false });
    } catch (error) {
      setNotice({ message: error.message, error: true });
    } finally {
      setUploading(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    setNotice({ message: '', error: false });
    try {
      const payload = {
        fullName: form.fullName,
        headline: form.headline,
        biography: form.biography,
        introduction: form.introduction,
        profileImage: form.profileImage,
        location: form.location,
        email: form.email,
        phone: form.phone,
        showEmail: form.showEmail,
        showPhone: form.showPhone,
        socialLinks: parseSocialLinks(socials),
        resumeUrl: form.resumeUrl || '',
        professionalStatus: form.professionalStatus || '',
        whatsapp: form.whatsapp || '',
        showWhatsapp: form.showWhatsapp,
        githubUsername: form.githubUsername || '',
        identities: identitiesText.split('\n').map((s) => s.trim()).filter(Boolean),
        currentFocus: form.currentFocus || '',
        careerInterests: form.careerInterests || '',
        technicalBackground: form.technicalBackground || '',
        developmentPhilosophy: form.developmentPhilosophy || '',
        professionalGoals: form.professionalGoals || '',
      };
      if (resource.error && !profileMissing(resource.error)) throw new Error(resource.error);
      const method = profileMissing(resource.error) ? 'POST' : 'PUT';
      const { data } = await requestApi('profile', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setForm({ ...blankProfile, ...data });
      setSocials(socialLinksText(data.socialLinks));
      setIdentitiesText((data.identities || []).join('\n'));
      setNotice({ message: 'Public profile saved.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  return (
    <section className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
      <p className="eyebrow">Public profile</p>
      <h2 className="mt-2 font-heading text-3xl uppercase">Your photo &amp; story</h2>
      {resource.loading && <p className="mt-5 text-sm text-muted">Loading profile…</p>}
      {resource.error && !profileMissing(resource.error) && <p role="alert" className="mt-5 text-sm text-red-300">Could not load profile: {resource.error}</p>}
      <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={save}>
        <AdminField label="Full name" value={form.fullName} required onChange={(value) => update('fullName', value)} maxLength={120} />
        <AdminField label="Headline / role" value={form.headline} onChange={(value) => update('headline', value)} maxLength={200} />
        <AdminField label="Location" value={form.location} onChange={(value) => update('location', value)} maxLength={120} />
        <AdminField label="Public email" value={form.email} type="email" onChange={(value) => update('email', value)} maxLength={254} />
        <AdminField label="Profile photo URL" value={form.profileImage} onChange={(value) => update('profileImage', value)} />
        <label className="block text-sm text-muted">Upload photo
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-ember file:px-3 file:py-2 file:text-xs file:font-bold file:text-ink`} onChange={(event) => uploadPhoto(event.target.files?.[0])} />
          {uploading && <span className="mt-2 block text-xs text-flame">Uploading image…</span>}
        </label>
        {form.profileImage && <img src={resolveAssetUrl(form.profileImage)} alt="Profile preview" className="h-28 w-28 rounded-xl border border-line object-cover" />}
        <label className="block text-sm text-muted md:col-span-2">Biography
          <textarea value={form.biography} onChange={(event) => update('biography', event.target.value)} rows={5} maxLength={10000} className={inputClass} />
        </label>
        <label className="block text-sm text-muted md:col-span-2">Short introduction
          <textarea value={form.introduction} onChange={(event) => update('introduction', event.target.value)} rows={3} maxLength={2000} className={inputClass} />
        </label>
        <label className="block text-sm text-muted">Availability status
          <select value={form.professionalStatus || ''} onChange={(e) => update('professionalStatus', e.target.value)} className={inputClass}>
            <option value="">Not shown</option><option value="available">Available for work</option><option value="open_to_opportunities">Open to opportunities</option><option value="freelancing">Available for freelance</option><option value="employed">Currently employed</option><option value="not_available">Not available</option>
          </select>
        </label>
        <AdminField label="GitHub username" value={form.githubUsername} onChange={(value) => update('githubUsername', value)} maxLength={39} placeholder="used for the GitHub activity section" />
        <AdminField label="WhatsApp number (with country code)" value={form.whatsapp} onChange={(value) => update('whatsapp', value)} maxLength={30} placeholder="+8801XXXXXXXXX" />
        <label className="flex items-center gap-3 text-sm text-muted"><input type="checkbox" checked={form.showWhatsapp} onChange={(e) => update('showWhatsapp', e.target.checked)} /> Show WhatsApp publicly</label>
        <label className="block text-sm text-muted md:col-span-2">Professional identities (one per line, up to 6; rotates in the hero)
          <textarea value={identitiesText} onChange={(e) => setIdentitiesText(e.target.value)} rows={3} className={inputClass} placeholder={'Full-Stack Web Developer\nCybersecurity Engineer\nSEO Specialist'} />
        </label>
        {[['currentFocus', 'Current focus'], ['careerInterests', 'Career & technical interests'], ['technicalBackground', 'Technical background'], ['developmentPhilosophy', 'Development philosophy'], ['professionalGoals', 'Professional goals']].map(([key, label]) => (
          <label key={key} className="block text-sm text-muted md:col-span-2">{label}
            <textarea value={form[key] || ''} onChange={(e) => update(key, e.target.value)} rows={3} maxLength={3000} className={inputClass} />
          </label>
        ))}
        <ResumeUpload value={form.resumeUrl} onUploaded={(url) => { update('resumeUrl', url); setNotice({ message: 'Resume uploaded and linked.', error: false }); announceContentUpdated(); }} onError={(message) => setNotice({ message, error: true })} />
        <label className="flex items-center gap-3 text-sm text-muted"><input type="checkbox" checked={form.showEmail} onChange={(event) => update('showEmail', event.target.checked)} /> Show email publicly</label>
        <label className="flex items-center gap-3 text-sm text-muted"><input type="checkbox" checked={form.showPhone} onChange={(event) => update('showPhone', event.target.checked)} /> Show phone publicly</label>
        <AdminField label="Phone (optional)" value={form.phone} onChange={(value) => update('phone', value)} maxLength={30} />
        <label className="block text-sm text-muted md:col-span-2">Social links (one per line: platform|https://url|label)
          <textarea value={socials} onChange={(event) => setSocials(event.target.value)} rows={4} placeholder={'github|https://github.com/yourname|GitHub'} className={inputClass} />
        </label>
        <div className="md:col-span-2">
          <button type="submit" className="accent-button" disabled={resource.loading || uploading}>Save profile</button>
          <SaveStatus {...notice} />
        </div>
      </form>
    </section>
  );
}

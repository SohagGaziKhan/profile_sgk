import Project from '../model/project.model.js';
import Blog from '../model/blog.model.js';
import Skill from '../model/skill.model.js';
import Technology from '../model/technology.model.js';
import Experience from '../model/experience.model.js';
import Education from '../model/education.model.js';
import Certification from '../model/certification.model.js';
import Research from '../model/research.model.js';
import Media from '../model/media.model.js';
import ContactMessage from '../model/contact.model.js';
import { recentAudit } from './audit.service.js';

/**
 * Content statistics only. No visitor tracking exists in this backend, so no personal visitor data is collected.
 */
export async function getStats() {
  const count = (m, f = {}) => m.countDocuments(f);
  const [
    projects, projectsPublished, blogs, blogsPublished, blogsDraft, blogsScheduled,
    skills, technologies, experiences, education, certifications, research, media,
    unreadMessages, totalMessages, projectsDraft, recentMessages, recentActivity,
  ] = await Promise.all([
    count(Project), count(Project, { status: 'published' }),
    count(Blog), count(Blog, { status: 'published' }), count(Blog, { status: 'draft' }), count(Blog, { status: 'scheduled' }),
    count(Skill), count(Technology), count(Experience), count(Education), count(Certification), count(Research), count(Media),
    count(ContactMessage, { status: 'new' }), count(ContactMessage, { status: { $ne: 'spam' } }), count(Project, { status: 'draft' }),
    ContactMessage.find({ status: { $ne: 'spam' } }).sort({ createdAt: -1 }).limit(5).select('name email subject status createdAt').lean(),
    recentAudit(10),
  ]);
  return {
    totals: {
      projects, publishedProjects: projectsPublished, draftProjects: projectsDraft, totalMessages,
      blogs, publishedBlogs: blogsPublished, draftBlogs: blogsDraft, scheduledBlogs: blogsScheduled,
      skills, technologies, experiences, education, certifications, research, media, unreadMessages,
    },
    recentMessages,
    recentActivity,
  };
}

import ApiState from '../../components/ApiState.jsx';
import useApiResource from '../../hooks/useApiResource.js';

const labels = {
  projects: 'Total projects',
  publishedProjects: 'Published projects',
  draftProjects: 'Draft projects',
  blogs: 'Total blog posts',
  publishedBlogs: 'Published blog posts',
  draftBlogs: 'Draft blog posts',
  totalMessages: 'Contact messages',
  unreadMessages: 'Unread messages',
  skills: 'Skills',
};

export default function AdminDashboardPage() {
  const dashboard = useApiResource('admin/dashboard');
  const totals = dashboard.data?.totals || {};

  return (
    <section>
      <p className="eyebrow">Admin overview</p>
      <h1 className="mt-2 font-heading text-4xl font-bold uppercase sm:text-5xl">Welcome <span className="text-ember">back.</span></h1>
      <p className="mt-3 text-sm text-muted">Manage the live content and appearance of your portfolio.</p>
      <ApiState loading={dashboard.loading} error={dashboard.error}>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Object.entries(labels).map(([key, label]) => (
            <article key={key} className="rounded-2xl border border-line bg-panel p-5">
              <p className="font-heading text-4xl text-flame">{totals[key] ?? 0}</p>
              <p className="mt-2 text-sm text-muted">{label}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-heading text-2xl uppercase">Recent contact messages</h2>
            {dashboard.data?.recentMessages?.length ? dashboard.data.recentMessages.map((message) => (
              <article key={message._id} className="mt-4 border-t border-line pt-4">
                <p className="font-medium">{message.subject || 'New message'} <span className="text-xs text-muted">· {message.status}</span></p>
                <p className="mt-1 text-sm text-muted">{message.name} · {message.email}</p>
              </article>
            )) : <p className="mt-4 text-sm text-muted">No recent messages.</p>}
          </section>
          <section className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-heading text-2xl uppercase">Recent admin activity</h2>
            {dashboard.data?.recentActivity?.length ? dashboard.data.recentActivity.map((activity, index) => (
              <p key={`${activity.action}-${index}`} className="mt-4 border-t border-line pt-4 text-sm text-muted">
                <span className="text-white">{activity.action}</span> · {activity.resourceType}
              </p>
            )) : <p className="mt-4 text-sm text-muted">No recent activity.</p>}
          </section>
        </div>
      </ApiState>
    </section>
  );
}

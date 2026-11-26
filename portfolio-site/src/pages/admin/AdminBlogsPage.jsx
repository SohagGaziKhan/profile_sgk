import { useEffect, useState } from 'react';
import ApiState from '../../components/ApiState.jsx';
import AdminField, { inputClass } from '../../components/admin/AdminField.jsx';
import SaveStatus from '../../components/admin/SaveStatus.jsx';
import { announceContentUpdated, requestApi } from '../../api/client.js';
import useApiResource from '../../hooks/useApiResource.js';
import BodyEditor, { ArticleImages, figureHtml } from '../../components/admin/BlogEditorTools.jsx';
import { ImageField } from '../../components/admin/ResourceForm.jsx';

const blankForm = {
  title: '', slug: '', subtitle: '', images: [], shortDescription: '', featuredImage: '', category: '',
  tags: '', contentFormat: 'html', status: 'draft', isFeatured: false, scheduledAt: '',
};

function populateForm(blog) {
  return {
    ...blankForm,
    title: blog.title || '',
    slug: blog.slug || '',
    subtitle: blog.subtitle || '',
    images: (blog.images || []).map(({ url, alt, caption }) => ({ url, alt: alt || '', caption: caption || '' })),
    shortDescription: blog.shortDescription || '',
    featuredImage: blog.featuredImage || '',
    category: typeof blog.category === 'object' ? blog.category?._id : blog.category || '',
    tags: (blog.tags || []).join(', '),
    contentFormat: blog.contentFormat || 'html',
    status: blog.status || 'draft',
    isFeatured: Boolean(blog.isFeatured),
    scheduledAt: blog.scheduledAt ? new Date(blog.scheduledAt).toISOString().slice(0, 16) : '',
  };
}

export default function AdminBlogsPage() {
  const blogs = useApiResource('blogs/admin/list?limit=100');
  const categories = useApiResource('blogs/categories/admin/list?limit=100');
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(blankForm);
  const [content, setContent] = useState('');
  const [notice, setNotice] = useState({ message: '', error: false });
  const [saving, setSaving] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryBusy, setCategoryBusy] = useState(false);

  useEffect(() => {
    if (!selectedId) {
      setForm(blankForm);
      setContent('');
    }
  }, [selectedId]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function editBlog(id) {
    setNotice({ message: '', error: false });
    try {
      const { data } = await requestApi(`blogs/admin/${id}`);
      setSelectedId(data._id);
      setForm(populateForm(data));
      setContent(data.contentFormat === 'blocks' ? JSON.stringify(data.content || [], null, 2) : data.content || '');
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  async function saveBlog(event) {
    event.preventDefault();
    setSaving(true);
    setNotice({ message: '', error: false });
    try {
      const articleContent = form.contentFormat === 'blocks' ? JSON.parse(content) : content;
      const payload = {
        title: form.title,
        shortDescription: form.shortDescription,
        subtitle: form.subtitle,
        images: form.images,
        contentFormat: form.contentFormat,
        content: articleContent,
        category: form.category,
        tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        featuredImage: form.featuredImage,
        status: form.status,
        isFeatured: form.isFeatured,
        scheduledAt: form.status === 'scheduled' && form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
        ...(form.slug ? { slug: form.slug } : {}),
      };
      const path = selectedId ? `blogs/${selectedId}` : 'blogs';
      const { data } = await requestApi(path, {
        method: selectedId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      setSelectedId(data._id);
      setForm(populateForm(data));
      setNotice({ message: 'Article saved.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error instanceof SyntaxError ? `Article blocks must be valid JSON: ${error.message}` : error.message, error: true });
    } finally {
      setSaving(false);
    }
  }

  async function changePublishState(blog) {
    setNotice({ message: '', error: false });
    try {
      const action = blog.status === 'published' ? 'unpublish' : 'publish';
      await requestApi(`blogs/${blog._id}/${action}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      setNotice({ message: `Article ${action === 'publish' ? 'published' : 'unpublished'}.`, error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  async function deleteBlog(blog) {
    if (!window.confirm(`Permanently delete "${blog.title}"?`)) return;
    try {
      await requestApi(`blogs/${blog._id}`, { method: 'DELETE' });
      if (selectedId === blog._id) setSelectedId('');
      setNotice({ message: 'Article deleted.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    }
  }

  async function addCategory(event) {
    event.preventDefault();
    setCategoryBusy(true);
    setNotice({ message: '', error: false });
    try {
      await requestApi('blogs/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: categoryName }),
      });
      setCategoryName('');
      setNotice({ message: 'Category added.', error: false });
      announceContentUpdated();
    } catch (error) {
      setNotice({ message: error.message, error: true });
    } finally {
      setCategoryBusy(false);
    }
  }

  const currentArticle = blogs.data?.find((item) => item._id === selectedId);

  return (
    <section>
      <p className="eyebrow">Publish and edit articles</p>
      <h1 className="mt-2 font-heading text-4xl font-bold uppercase sm:text-5xl">Blog <span className="text-ember">manager.</span></h1>
      <div className="mt-7 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-panel p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-heading text-2xl uppercase">Articles</h2>
              <button type="button" className="accent-button !px-4 !py-2" onClick={() => setSelectedId('')}>New article</button>
            </div>
            <ApiState loading={blogs.loading} error={blogs.error} empty={blogs.data?.length === 0 && 'No articles yet.'}>
              <div className="mt-4 max-h-[34rem] space-y-2 overflow-auto">
                {(blogs.data || []).map((blog) => (
                  <article key={blog._id} className={`rounded-xl border p-3 ${selectedId === blog._id ? 'border-ember bg-ember/5' : 'border-line'}`}>
                    <button type="button" onClick={() => editBlog(blog._id)} className="w-full text-left">
                      <span className="font-medium">{blog.title}</span>
                      <span className="mt-1 block text-xs text-muted">{blog.status} · {blog.slug}</span>
                    </button>
                    <div className="mt-3 flex gap-4 text-xs">
                      <button type="button" className="text-flame hover:text-white" onClick={() => changePublishState(blog)}>{blog.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                      <button type="button" className="text-red-300 hover:text-red-200" onClick={() => deleteBlog(blog)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </ApiState>
          </section>
          <section className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-heading text-2xl uppercase">Categories</h2>
            {categories.error && <p role="alert" className="mt-3 text-sm text-red-300">{categories.error}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {(categories.data || []).map((category) => <span key={category._id} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{category.name}</span>)}
            </div>
            <form onSubmit={addCategory} className="mt-4 flex gap-2">
              <input aria-label="New category name" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} required maxLength={80} placeholder="New category" className="min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 py-2 text-sm outline-none focus:border-ember" />
              <button type="submit" className="rounded-xl border border-line px-4 text-sm hover:border-ember" disabled={categoryBusy}>{categoryBusy ? 'Adding…' : 'Add'}</button>
            </form>
          </section>
        </div>

        <form className="space-y-4 rounded-2xl border border-line bg-panel p-5 sm:p-7" onSubmit={saveBlog}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">{selectedId ? `Editing · ${currentArticle?.status || 'article'}` : 'New post'}</p>
              <h2 className="mt-1 font-heading text-2xl uppercase">{selectedId ? 'Edit article' : 'Create article'}</h2>
            </div>
            {currentArticle?.slug && <a className="text-sm text-flame hover:text-white" href={`/blog/${currentArticle.slug}`} target="_blank" rel="noreferrer">View public blog ↗</a>}
          </div>
          <AdminField label="Title" value={form.title} onChange={(value) => update('title', value)} maxLength={200} required />
          <AdminField label="Slug (optional)" value={form.slug} onChange={(value) => update('slug', value)} maxLength={100} placeholder="generated-from-title" />
          <label className="block text-sm text-muted">Short description
            <textarea required maxLength={500} value={form.shortDescription} onChange={(event) => update('shortDescription', event.target.value)} rows={2} className={inputClass} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-muted">Category
              <select required value={form.category} onChange={(event) => update('category', event.target.value)} className={inputClass}>
                <option value="">Choose category</option>
                {(categories.data || []).map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
              </select>
            </label>
            <label className="block text-sm text-muted">Status
              <select value={form.status} onChange={(event) => update('status', event.target.value)} className={inputClass}>
                <option value="draft">Draft</option><option value="published">Published</option><option value="scheduled">Scheduled</option>
              </select>
            </label>
          </div>
          {form.status === 'scheduled' && <AdminField label="Publish at" type="datetime-local" value={form.scheduledAt} onChange={(value) => update('scheduledAt', value)} required />}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-muted">Content format
              <select value={form.contentFormat} onChange={(event) => update('contentFormat', event.target.value)} className={inputClass}>
                <option value="html">Sanitized HTML</option><option value="blocks">Structured blocks (JSON)</option>
              </select>
            </label>
            <AdminField label="Subtitle (optional)" value={form.subtitle} onChange={(value) => update('subtitle', value)} maxLength={300} />
          </div>
          <div>
            <p className="text-sm text-muted">Cover image</p>
            <ImageField field={{ label: 'Cover image' }} value={form.featuredImage} onChange={(value) => update('featuredImage', value)} />
          </div>
          <ArticleImages images={form.images} onChange={(value) => update('images', value)} onInsert={(img) => setContent((c) => `${c}${figureHtml(img)}`)} />
          <AdminField label="Tags (comma separated)" value={form.tags} onChange={(value) => update('tags', value)} placeholder="react, security, product" />
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.isFeatured} onChange={(event) => update('isFeatured', event.target.checked)} /> Feature this article</label>
          {form.contentFormat === 'blocks'
            ? <label className="block text-sm text-muted">Blocks JSON
                <textarea required value={content} onChange={(event) => setContent(event.target.value)} rows={16} className={`${inputClass} font-mono text-xs`} placeholder='[{"type":"paragraph","text":"Write your article"}]' />
              </label>
            : <div><p className="text-sm text-muted">Article body</p><BodyEditor value={content} onChange={setContent} images={form.images} /></div>}
          <SaveStatus {...notice} />
          <button type="submit" className="accent-button" disabled={saving}>{saving ? 'Saving…' : 'Save article'}</button>
        </form>
      </div>
    </section>
  );
}

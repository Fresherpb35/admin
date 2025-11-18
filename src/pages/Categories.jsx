import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { createCategory, deleteCategory, fetchCategories, updateCategory } from '../api/admin';
import { PlusIcon, PencilIcon, TrashIcon, ArrowPathIcon, CheckIcon, XMarkIcon, FolderIcon } from '@heroicons/react/24/outline';

export default function CategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const data = await fetchCategories(token);
        if (!isMounted) return;
        setCategories(data || []);
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load categories');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (token) load();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    setSavingId('new');
    try {
      const created = await createCategory(token, {
        name: form.name.trim(),
        description: form.description.trim() || null,
      });
      setCategories((prev) => [created, ...prev]);
      setForm({ name: '', description: '' });
      toast.success('Category created successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to create category');
    } finally {
      setSavingId(null);
    }
  };

  const handleUpdate = async (category, updates) => {
    setSavingId(category.id);
    try {
      const updated = await updateCategory(token, category.id, updates);
      setCategories((prev) => prev.map((c) => (c.id === category.id ? updated : c)));
      toast.success('Category updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update category');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) return;
    setSavingId(category.id);
    try {
      await deleteCategory(token, category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      toast.success('Category deleted successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to delete category');
    } finally {
      setSavingId(null);
    }
  };

  const SkeletonCard = () => (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-5 w-40 rounded bg-slate-800/70" />
          <div className="h-4 w-64 rounded bg-slate-900/70" />
        </div>
        <div className="flex space-x-2">
          <div className="h-9 w-16 rounded-lg bg-slate-900/70" />
          <div className="h-9 w-16 rounded-lg bg-slate-900/70" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">Categories</h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Organize apps into categories to help users discover relevant content
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-sm font-medium text-slate-300">
              {categories.length} {categories.length === 1 ? 'Category' : 'Categories'}
            </span>
          </div>
        </div>
      </div>

      {/* Create Category Form */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center">
              <PlusIcon className="w-4 h-4 text-sky-400" />
            </div>
            <h2 className="text-lg font-semibold text-slate-100">Create New Category</h2>
          </div>
          
          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1fr,2fr,auto]">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center space-x-1">
                <span>Category Name</span>
                <span className="text-red-400">*</span>
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter category name..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Description</label>
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Optional description for this category..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={savingId === 'new' || !form.name.trim()}
                className="inline-flex w-full items-center justify-center space-x-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {savingId === 'new' ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <PlusIcon className="w-4 h-4" />
                    <span>Create Category</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Categories List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">All Categories</h2>
          <span className="text-sm text-slate-400">
            {categories.length} of {categories.length} shown
          </span>
        </div>

        {loading ? (
          // Loading Skeletons
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : categories.length === 0 ? (
          // Empty State
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-12 text-center">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
                <FolderIcon className="w-8 h-8 text-slate-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-slate-100">No categories yet</h3>
                <p className="text-slate-400 max-w-sm">
                  Create your first category to start organizing apps
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Categories List
          <div className="space-y-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                busy={savingId === category.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryCard({ category, onUpdate, onDelete, busy }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState({ 
    name: category.name || '', 
    description: category.description || '' 
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocal((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!local.name.trim()) {
      toast.error('Category name is required');
      return;
    }
    await onUpdate(category, {
      name: local.name.trim(),
      description: local.description.trim() || null,
    });
    setEditing(false);
  };

  const handleCancel = () => {
    setLocal({ name: category.name || '', description: category.description || '' });
    setEditing(false);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 hover:border-slate-700 transition-colors duration-200">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        {/* Category Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
              <FolderIcon className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              {editing ? (
                <div className="space-y-3">
                  <input
                    name="name"
                    value={local.name}
                    onChange={handleChange}
                    placeholder="Category name"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                  <input
                    name="description"
                    value={local.description}
                    onChange={handleChange}
                    placeholder="Category description (optional)"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold text-slate-100 truncate">
                    {category.name}
                  </h3>
                  {category.description && (
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {category.description}
                    </p>
                  )}
                  <div className="flex items-center space-x-4 text-xs text-slate-500 pt-2">
                    <span>Created: {new Date(category.created_at).toLocaleDateString()}</span>
                    <span>Updated: {new Date(category.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 lg:flex-col lg:space-x-0 lg:space-y-2 lg:w-28">
          {editing ? (
            <>
              <button
                onClick={handleSave}
                disabled={busy}
                className="inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-lg bg-emerald-500 text-sm font-medium text-white hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex-1 lg:flex-none"
              >
                {busy ? (
                  <ArrowPathIcon className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckIcon className="w-4 h-4" />
                    <span>Save</span>
                  </>
                )}
              </button>
              <button
                onClick={handleCancel}
                disabled={busy}
                className="inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border border-slate-700 text-sm font-medium text-slate-200 hover:bg-slate-800/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex-1 lg:flex-none"
              >
                <XMarkIcon className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                disabled={busy}
                className="inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border border-slate-700 text-sm font-medium text-slate-200 hover:bg-slate-800/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex-1 lg:flex-none"
              >
                <PencilIcon className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => onDelete(category)}
                disabled={busy}
                className="inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-lg border border-red-500/60 text-sm font-medium text-red-200 hover:bg-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex-1 lg:flex-none"
              >
                {busy ? (
                  <ArrowPathIcon className="w-4 h-4 animate-spin text-red-200" />
                ) : (
                  <>
                    <TrashIcon className="w-4 h-4" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
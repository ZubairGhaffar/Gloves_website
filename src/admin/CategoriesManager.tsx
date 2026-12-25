import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import type { Category } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from '../components/SafeImage';

export function CategoriesManager() {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    name: '',
    description: '',
    image: '',
    parentId: '',
    displayOrder: 1,
    active: true,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/admin/categories'),
  });

  const categories = data?.items || [];
  const rootCategories = categories.filter((c) => !c.parentId);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin-categories'] });
    qc.invalidateQueries({ queryKey: ['public-categories'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = { ...draft, parentId: draft.parentId || null, displayOrder: Number(draft.displayOrder) };
      return editingId
        ? apiRequest(`/api/admin/categories/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) })
        : apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      pushToast(editingId ? 'Category updated.' : 'Category created.');
      setModalOpen(false);
      refresh();
    },
    onError: (err) => pushToast(err instanceof Error ? err.message : 'Unable to save category.', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      pushToast('Category deleted.');
      refresh();
    },
    onError: (err) => pushToast(err instanceof Error ? err.message : 'Delete blocked.', 'error'),
  });

  const openCreate = () => {
    setEditingId(null);
    setDraft({ name: '', description: '', image: '', parentId: '', displayOrder: categories.length + 1, active: true });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setDraft({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      parentId: cat.parentId || '',
      displayOrder: cat.displayOrder,
      active: cat.active,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadFile('/api/admin/upload', file, draft.name);
      setDraft((d) => ({ ...d, image: up.url }));
      pushToast('Category image uploaded.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Categories</h1>
          <p className="text-sm text-slate-600">
            New categories and nested subcategories automatically appear in the public navigation mega menu and catalog.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead className="bg-[#F4F5F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Parent</th>
              <th className="px-4 py-3 text-right">Products</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">Loading categories...</td></tr>
            ) : categories.map((cat) => {
              const parent = categories.find((p) => p.id === cat.parentId);
              return (
                <tr key={cat.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs tabular-nums">{cat.displayOrder}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 bg-[#F4F5F7] shrink-0 overflow-hidden">
                        <SafeImage src={cat.image} alt={cat.name} fallbackLabel={cat.name} />
                      </div>
                      <span className="font-semibold text-[#101820]">{cat.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{cat.slug}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{parent?.name || 'Root'}</td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">{cat.productCount ?? 0}</td>
                  <td className="px-4 py-3 text-xs font-medium">{cat.active ? 'Active' : 'Hidden'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button type="button" onClick={() => openEdit(cat)} aria-label={`Edit ${cat.name}`} className="p-2 text-slate-600 hover:text-[#174D82] cursor-pointer"><Edit2 className="w-4 h-4" /></button>
                      <button type="button" onClick={() => deleteMutation.mutate(cat.id)} aria-label={`Delete ${cat.name}`} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-[#101820]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Category editor">
          <div className="bg-white w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-display text-2xl font-bold text-[#101820]">
                {editingId ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal" className="p-1 text-slate-500 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category Name *</label>
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Parent Category</label>
                <select value={draft.parentId} onChange={(e) => setDraft({ ...draft, parentId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm bg-white">
                  <option value="">None (Root Category)</option>
                  {rootCategories.filter((c) => c.id !== editingId).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Display Order</label>
                <input type="number" value={draft.displayOrder} onChange={(e) => setDraft({ ...draft, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-300 text-sm font-mono" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Cover Image</label>
              <div className="flex gap-2">
                <input value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} placeholder="/uploads/..." className="flex-1 px-3 py-2 border border-slate-300 text-xs" />
                <label className="px-3 py-2 bg-slate-100 border border-slate-300 text-xs font-semibold cursor-pointer whitespace-nowrap">
                  Upload
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} className="accent-[#101820]" />
              <span>Active on public site</span>
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-slate-300 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="button" onClick={() => saveMutation.mutate()} className="px-5 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">Save Category</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

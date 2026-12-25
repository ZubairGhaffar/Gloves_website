import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Layers } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Category } from '../lib/types';
import { resolveCategoryShowcase } from '../lib/categoryShowcase';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from '../components/SafeImage';
import { CategoryAdminEditor } from './CategoryAdminEditor';

export function CategoriesManager() {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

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

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      pushToast('Category deleted.');
      refresh();
    },
    onError: (err) => pushToast(err instanceof Error ? err.message : 'Delete blocked.', 'error'),
  });

  const openCreate = () => {
    setEditingCategory(null);
    setEditorOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCategory(cat);
    setEditorOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Categories</h1>
          <p className="text-sm text-slate-600">
            Manage the layered Working Gloves Range showcase, transparent product cutouts, background stages, and navigation menu.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs font-bold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[780px]">
          <thead className="bg-[#F4F5F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Cutout &amp; Stage</th>
              <th className="px-4 py-3">Showcase</th>
              <th className="px-4 py-3 text-right">Products</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Loading categories...
                </td>
              </tr>
            ) : (
              categories.map((cat, idx) => {
                const resolved = resolveCategoryShowcase(cat, idx);
                return (
                  <tr key={cat.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">{cat.displayOrder}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 bg-[#101820]/5 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center p-0.5">
                          {resolved.productImage ? (
                            <img
                              src={resolved.productImage}
                              alt={cat.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <SafeImage src={cat.image} alt={cat.name} fallbackLabel={cat.name} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#101820] truncate">{cat.name}</p>
                          <p className="font-mono text-[11px] text-slate-400 truncate">{cat.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span
                          className="w-3 h-3 shrink-0 border border-black/15"
                          style={{ backgroundColor: resolved.accentColor }}
                        />
                        <span className="truncate max-w-[140px]">
                          {resolved.stageVariant.replace('-', ' ')}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-[11px] text-slate-500 whitespace-nowrap">
                          {resolved.productImage ? 'PNG Cutout' : 'Silhouette'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {resolved.showInShowcase ? 'Featured Grid' : 'Expanded List'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                      {cat.productCount ?? 0}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {cat.active ? 'Active' : 'Hidden'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit composition for ${cat.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#174D82] hover:bg-slate-100 cursor-pointer"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="p-2 text-slate-500 hover:text-[#174D82] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(cat.id)}
                          aria-label={`Delete ${cat.name}`}
                          className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {editorOpen && (
        <CategoryAdminEditor
          editingCategory={editingCategory}
          rootCategories={rootCategories}
          defaultDisplayOrder={categories.length + 1}
          onClose={() => setEditorOpen(false)}
          onSaved={() => {
            setEditorOpen(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}

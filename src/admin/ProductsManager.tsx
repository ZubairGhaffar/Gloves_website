import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Copy, Trash2, Edit2, Download, Upload, X, Star } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import type { Category, Product } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from '../components/SafeImage';

const emptyDraft = {
  name: '',
  sku: '',
  categoryId: '',
  subcategoryId: '',
  shortDescription: '',
  description: '',
  materials: '',
  sizes: 'S (7), M (8), L (9), XL (10), 2XL (11)',
  colors: '',
  industries: '',
  features: '',
  certifications: '',
  images: [] as string[],
  datasheetUrl: '',
  moq: '',
  priceNote: '',
  featured: false,
  status: 'published' as Product['status'],
  seoTitle: '',
  seoDescription: '',
};

export function ProductsManager() {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [specRows, setSpecRows] = useState<Array<{ label: string; value: string }>>([]);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [csvReport, setCsvReport] = useState<string | null>(null);

  const { data: prodData, isLoading } = useQuery({
    queryKey: ['admin-products', search],
    queryFn: () => apiRequest<{ items: Product[] }>(`/api/admin/products?q=${encodeURIComponent(search)}`),
  });

  const { data: catData } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/admin/categories'),
  });

  const categories = catData?.items || [];
  const rootCats = categories.filter((c) => !c.parentId);
  const subCats = categories.filter((c) => c.parentId === draft.categoryId);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin-products'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    qc.invalidateQueries({ queryKey: ['public-products'] });
    qc.invalidateQueries({ queryKey: ['public-featured'] });
    qc.invalidateQueries({ queryKey: ['public-categories'] });
  };

  const splitComma = (val: string) =>
    val.split(',').map((s) => s.trim()).filter(Boolean);

  const openCreate = () => {
    setEditingId(null);
    setDraft({ ...emptyDraft, categoryId: rootCats[0]?.id || '' });
    setSpecRows([]);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setDraft({
      name: p.name,
      sku: p.sku,
      categoryId: p.categoryId,
      subcategoryId: p.subcategoryId || '',
      shortDescription: p.shortDescription || '',
      description: p.description,
      materials: p.materials.join(', '),
      sizes: p.sizes.join(', '),
      colors: p.colors.join(', '),
      industries: p.industries.join(', '),
      features: p.features.join(', '),
      certifications: p.certifications.join(', '),
      images: p.images || [],
      datasheetUrl: p.datasheetUrl || '',
      moq: p.moq || '',
      priceNote: p.priceNote || '',
      featured: p.featured,
      status: p.status,
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
    });
    setSpecRows(p.specifications || []);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: draft.name,
        sku: draft.sku,
        categoryId: draft.categoryId,
        subcategoryId: draft.subcategoryId || null,
        shortDescription: draft.shortDescription,
        description: draft.description,
        materials: splitComma(draft.materials),
        sizes: splitComma(draft.sizes),
        colors: splitComma(draft.colors),
        industries: splitComma(draft.industries),
        features: splitComma(draft.features),
        certifications: splitComma(draft.certifications),
        specifications: specRows.filter((r) => r.label.trim() && r.value.trim()),
        images: draft.images.filter(Boolean),
        datasheetUrl: draft.datasheetUrl,
        moq: draft.moq,
        priceNote: draft.priceNote,
        featured: draft.featured,
        status: draft.status,
        seoTitle: draft.seoTitle,
        seoDescription: draft.seoDescription,
      };
      return editingId
        ? apiRequest(`/api/admin/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) })
        : apiRequest('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
    },
    onSuccess: () => {
      pushToast(editingId ? 'Product updated.' : 'Product created.');
      setModalOpen(false);
      refresh();
    },
    onError: (err) => pushToast(err instanceof Error ? err.message : 'Save failed.', 'error'),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/products/${id}/duplicate`, { method: 'POST' }),
    onSuccess: () => {
      pushToast('Product duplicated as draft.');
      refresh();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/products/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      pushToast('Product deleted.');
      refresh();
    },
    onError: (err) => pushToast(err instanceof Error ? err.message : 'Delete failed.', 'error'),
  });

  const toggleFeatured = useMutation({
    mutationFn: ({ id, featured }: { id: string; featured: boolean }) =>
      apiRequest(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify({ featured }) }),
    onSuccess: refresh,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const up = await uploadFile('/api/admin/upload', file, draft.name);
      setDraft((d) => ({ ...d, images: [...d.images, up.url] }));
      pushToast('Product image uploaded.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleDatasheetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadFile('/api/admin/upload', file, `${draft.sku} datasheet`);
      setDraft((d) => ({ ...d, datasheetUrl: up.url }));
      pushToast('Datasheet PDF uploaded.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Datasheet upload failed.', 'error');
    }
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiRequest<{ imported: number; skipped: number; errors: string[] }>(
        '/api/admin/products/import-csv',
        { method: 'POST', body: fd }
      );
      setCsvReport(`Imported ${res.imported} product(s), skipped ${res.skipped}. ${res.errors.join(' ')}`);
      refresh();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'CSV import failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Products</h1>
          <p className="text-sm text-slate-600">Create, edit, feature, publish, duplicate, or bulk import SKUs via CSV.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/products/export-csv"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-xs font-semibold text-[#101820] hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </a>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-xs font-semibold text-[#101820] hover:bg-slate-50 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import CSV
            <input type="file" accept=".csv,text/csv" onChange={handleCsvImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {csvReport && (
        <div className="bg-white border border-[#174D82] p-4 flex items-start justify-between gap-4 text-xs text-[#101820]">
          <span>{csvReport}</span>
          <button type="button" onClick={() => setCsvReport(null)} className="text-slate-400 hover:text-[#101820] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white border border-slate-200 p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="w-full max-w-md px-3.5 py-2 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
        />
      </div>

      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[780px]">
          <thead className="bg-[#F4F5F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-center">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Loading products...</td></tr>
            ) : (prodData?.items || []).map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-10 bg-[#F4F5F7] shrink-0 overflow-hidden">
                      <SafeImage src={p.images[0]} alt={p.name} fallbackLabel={p.sku} />
                    </div>
                    <span className="font-semibold text-[#101820] line-clamp-1">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-[#174D82] tabular-nums">{p.sku}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{p.categoryName}</td>
                <td className="px-4 py-3 text-xs font-medium capitalize">{p.status}</td>
                <td className="px-4 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => toggleFeatured.mutate({ id: p.id, featured: !p.featured })}
                    aria-label={p.featured ? `Unfeature ${p.name}` : `Feature ${p.name}`}
                    className={`p-1.5 cursor-pointer ${p.featured ? 'text-[#F5B820]' : 'text-slate-300 hover:text-slate-500'}`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button type="button" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`} className="p-2 text-slate-600 hover:text-[#174D82] cursor-pointer"><Edit2 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => duplicateMutation.mutate(p.id)} aria-label={`Duplicate ${p.name}`} className="p-2 text-slate-600 hover:text-[#174D82] cursor-pointer"><Copy className="w-4 h-4" /></button>
                    <button type="button" onClick={() => deleteMutation.mutate(p.id)} aria-label={`Delete ${p.name}`} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-[#101820]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={editingId ? 'Edit Product' : 'Create Product'}>
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-display text-3xl font-bold text-[#101820]">
                {editingId ? 'Edit Product' : 'Add Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal" className="p-2 text-slate-500 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SKU / Article Number *</label>
                <input value={draft.sku} onChange={(e) => setDraft({ ...draft, sku: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm font-mono" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value, subcategoryId: '' })} className="w-full px-3 py-2 border border-slate-300 text-sm bg-white">
                  {rootCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Subcategory (Optional)</label>
                <select value={draft.subcategoryId} onChange={(e) => setDraft({ ...draft, subcategoryId: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm bg-white">
                  <option value="">None</option>
                  {subCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Publication Status</label>
                <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Product['status'] })} className="w-full px-3 py-2 border border-slate-300 text-sm bg-white">
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} className="accent-[#101820]" />
                  <span>Mark as Featured Product</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Description *</label>
              <textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Materials (comma separated)</label>
                <input value={draft.materials} onChange={(e) => setDraft({ ...draft, materials: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sizes (comma separated)</label>
                <input value={draft.sizes} onChange={(e) => setDraft({ ...draft, sizes: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Colors (comma separated)</label>
                <input value={draft.colors} onChange={(e) => setDraft({ ...draft, colors: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Features (comma separated)</label>
                <input value={draft.features} onChange={(e) => setDraft({ ...draft, features: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Industries (comma separated)</label>
                <input value={draft.industries} onChange={(e) => setDraft({ ...draft, industries: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Verified Certifications (only if verified)</label>
                <input value={draft.certifications} onChange={(e) => setDraft({ ...draft, certifications: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">MOQ (Optional)</label>
                <input value={draft.moq} onChange={(e) => setDraft({ ...draft, moq: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Datasheet PDF</label>
                <div className="flex gap-2">
                  <input value={draft.datasheetUrl} onChange={(e) => setDraft({ ...draft, datasheetUrl: e.target.value })} className="flex-1 px-3 py-2 border border-slate-300 text-xs" placeholder="/uploads/..." />
                  <label className="px-3 py-2 bg-slate-100 border border-slate-300 text-xs font-semibold cursor-pointer whitespace-nowrap">
                    Upload
                    <input type="file" accept=".pdf" onChange={handleDatasheetUpload} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            {/* Technical specs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">Technical Specifications</label>
                <button type="button" onClick={() => setSpecRows((r) => [...r, { label: '', value: '' }])} className="text-xs font-semibold text-[#174D82] cursor-pointer">
                  + Add Row
                </button>
              </div>
              {specRows.map((row, i) => (
                <div key={i} className="flex gap-2">
                  <input placeholder="Label" value={row.label} onChange={(e) => { const n = [...specRows]; n[i].label = e.target.value; setSpecRows(n); }} className="w-1/3 px-2.5 py-1.5 border border-slate-300 text-xs" />
                  <input placeholder="Value" value={row.value} onChange={(e) => { const n = [...specRows]; n[i].value = e.target.value; setSpecRows(n); }} className="flex-1 px-2.5 py-1.5 border border-slate-300 text-xs" />
                  <button type="button" onClick={() => setSpecRows((r) => r.filter((_, idx) => idx !== i))} className="px-2 text-slate-400 hover:text-red-600 cursor-pointer"><X className="w-4 h-4" /></button>
                </div>
              ))}
            </div>

            {/* Images */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold">Product Images</label>
              <div className="flex flex-wrap gap-3">
                {draft.images.map((url, idx) => (
                  <div key={idx} className="relative w-20 h-16 border border-slate-200 bg-[#F4F5F7]">
                    <SafeImage src={url} alt={`Product ${idx + 1}`} />
                    <button
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, images: d.images.filter((_, i) => i !== idx) }))}
                      className="absolute -top-2 -right-2 bg-red-600 text-white p-0.5 rounded-full cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <label className="w-28 h-16 border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500 hover:border-[#174D82] cursor-pointer">
                  {uploadingImg ? 'Uploading...' : '+ Upload'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold mb-1">SEO Title</label>
                <input value={draft.seoTitle} onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SEO Description</label>
                <input value={draft.seoDescription} onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-xs" />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-5 py-2.5 border border-slate-300 text-xs font-semibold cursor-pointer">Cancel</button>
              <button
                type="button"
                disabled={saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
                className="px-6 py-2.5 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs font-bold cursor-pointer"
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, GripVertical, X, Eye, EyeOff } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import type { HeroSlide } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from '../components/SafeImage';

const emptySlide = {
  title: '',
  subtitle: '',
  description: '',
  desktopImage: '',
  mobileImage: '',
  categorySlug: '',
  primaryCtaLabel: 'Explore Range',
  primaryCtaHref: '/products',
  secondaryCtaLabel: '',
  secondaryCtaHref: '',
  textAlignment: 'left' as 'left' | 'center',
  overlayOpacity: 0.62,
  displayOrder: 1,
  active: true,
  startDate: '',
  endDate: '',
};

export function HeroSlidesManager() {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(emptySlide);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-slides'],
    queryFn: () => apiRequest<{ items: HeroSlide[] }>('/api/admin/slides'),
  });

  const slides = data?.items || [];

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['admin-slides'] });
    qc.invalidateQueries({ queryKey: ['public-slides'] });
    qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      editingId
        ? apiRequest(`/api/admin/slides/${editingId}`, { method: 'PUT', body: JSON.stringify(draft) })
        : apiRequest('/api/admin/slides', { method: 'POST', body: JSON.stringify(draft) }),
    onSuccess: () => {
      pushToast(editingId ? 'Slide updated.' : 'Hero slide added.');
      setModalOpen(false);
      refresh();
    },
    onError: (err) => pushToast(err instanceof Error ? err.message : 'Unable to save slide.', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/slides/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      pushToast('Slide deleted.');
      refresh();
    },
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      apiRequest(`/api/admin/slides/${id}`, { method: 'PUT', body: JSON.stringify({ active }) }),
    onSuccess: refresh,
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) =>
      apiRequest('/api/admin/slides/reorder', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),
    onSuccess: () => {
      pushToast('Slide order saved.');
      refresh();
    },
  });

  const moveSlide = (from: number, to: number) => {
    if (to < 0 || to >= slides.length || from === to) return;
    const copy = [...slides];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    reorderMutation.mutate(copy.map((s) => s.id));
  };

  const handleUpload = async (field: 'desktopImage' | 'mobileImage', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const up = await uploadFile('/api/admin/upload', file, draft.title || 'Hero slide banner');
      setDraft((d) => ({ ...d, [field]: up.url }));
      pushToast('Banner image uploaded.');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Homepage Hero Slider</h1>
          <p className="text-sm text-slate-600">
            Upload banners, edit headings and CTA links, schedule campaigns, and drag or use arrows to reorder slides.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setDraft({ ...emptySlide, displayOrder: slides.length + 1 });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Slide
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-white border border-slate-200 animate-pulse" />)}
        </div>
      ) : (
        <div className="space-y-3">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) moveSlide(dragIdx, idx);
                setDragIdx(null);
              }}
              className="bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <GripVertical className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block cursor-grab" aria-hidden="true" />
              <div className="w-full sm:w-36 aspect-[16/9] bg-[#101820] shrink-0 overflow-hidden">
                <SafeImage src={slide.desktopImage} alt={slide.title} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono text-[#174D82] tabular-nums">
                  #{idx + 1} · {slide.active ? 'Active' : 'Inactive'} · {slide.primaryCtaHref}
                </p>
                <h3 className="font-display text-2xl font-bold text-[#101820] truncate">{slide.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-1">{slide.description}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button type="button" disabled={idx === 0} onClick={() => moveSlide(idx, idx - 1)} aria-label="Move slide up" className="p-2 text-slate-500 hover:text-[#101820] disabled:opacity-30 cursor-pointer"><ArrowUp className="w-4 h-4" /></button>
                <button type="button" disabled={idx === slides.length - 1} onClick={() => moveSlide(idx, idx + 1)} aria-label="Move slide down" className="p-2 text-slate-500 hover:text-[#101820] disabled:opacity-30 cursor-pointer"><ArrowDown className="w-4 h-4" /></button>
                <button
                  type="button"
                  onClick={() => toggleActive.mutate({ id: slide.id, active: !slide.active })}
                  aria-label={slide.active ? `Deactivate ${slide.title}` : `Activate ${slide.title}`}
                  className="p-2 text-slate-600 hover:text-[#174D82] cursor-pointer"
                >
                  {slide.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(slide.id);
                    setDraft({
                      title: slide.title,
                      subtitle: slide.subtitle || '',
                      description: slide.description,
                      desktopImage: slide.desktopImage,
                      mobileImage: slide.mobileImage || '',
                      categorySlug: slide.categorySlug || '',
                      primaryCtaLabel: slide.primaryCtaLabel,
                      primaryCtaHref: slide.primaryCtaHref,
                      secondaryCtaLabel: slide.secondaryCtaLabel || '',
                      secondaryCtaHref: slide.secondaryCtaHref || '',
                      textAlignment: slide.textAlignment,
                      overlayOpacity: slide.overlayOpacity,
                      displayOrder: slide.displayOrder,
                      active: slide.active,
                      startDate: slide.startDate || '',
                      endDate: slide.endDate || '',
                    });
                    setModalOpen(true);
                  }}
                  aria-label={`Edit ${slide.title}`}
                  className="p-2 text-slate-600 hover:text-[#174D82] cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => deleteMutation.mutate(slide.id)} aria-label={`Delete ${slide.title}`} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-[#101820]/70 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Hero slide editor">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-display text-2xl font-bold text-[#101820]">{editingId ? 'Edit Slide' : 'Add Slide'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Close modal" className="p-1 text-slate-500 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            {draft.desktopImage && (
              <div className="relative h-40 bg-[#101820] overflow-hidden">
                <SafeImage src={draft.desktopImage} alt="Slide preview" />
                <div className="absolute inset-0 flex items-center px-6" style={{ background: `rgba(16,24,32,${draft.overlayOpacity})` }}>
                  <div className={draft.textAlignment === 'center' ? 'mx-auto text-center' : ''}>
                    <p className="text-[11px] uppercase tracking-widest text-[#F5B820]">{draft.subtitle}</p>
                    <p className="font-display text-2xl font-bold text-white">{draft.title || 'Headline Preview'}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Heading *</label>
                <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Subtitle / Kicker</label>
                <input value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Desktop Banner Image *</label>
                <div className="flex gap-2">
                  <input value={draft.desktopImage} onChange={(e) => setDraft({ ...draft, desktopImage: e.target.value })} className="flex-1 px-3 py-2 border border-slate-300 text-xs" />
                  <label className="px-3 py-2 bg-slate-100 border border-slate-300 text-xs font-semibold cursor-pointer">
                    Upload
                    <input type="file" accept="image/*" onChange={(e) => handleUpload('desktopImage', e)} className="hidden" />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile Banner (Optional)</label>
                <div className="flex gap-2">
                  <input value={draft.mobileImage} onChange={(e) => setDraft({ ...draft, mobileImage: e.target.value })} className="flex-1 px-3 py-2 border border-slate-300 text-xs" />
                  <label className="px-3 py-2 bg-slate-100 border border-slate-300 text-xs font-semibold cursor-pointer">
                    Upload
                    <input type="file" accept="image/*" onChange={(e) => handleUpload('mobileImage', e)} className="hidden" />
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Primary CTA Label</label>
                <input value={draft.primaryCtaLabel} onChange={(e) => setDraft({ ...draft, primaryCtaLabel: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Primary CTA Destination</label>
                <input value={draft.primaryCtaHref} onChange={(e) => setDraft({ ...draft, primaryCtaHref: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Secondary CTA Label</label>
                <input value={draft.secondaryCtaLabel} onChange={(e) => setDraft({ ...draft, secondaryCtaLabel: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Secondary CTA Destination</label>
                <input value={draft.secondaryCtaHref} onChange={(e) => setDraft({ ...draft, secondaryCtaHref: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Alignment</label>
                <select value={draft.textAlignment} onChange={(e) => setDraft({ ...draft, textAlignment: e.target.value as 'left' | 'center' })} className="w-full px-3 py-2 border border-slate-300 text-sm bg-white">
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Overlay Opacity ({Math.round(draft.overlayOpacity * 100)}%)</label>
                <input type="range" min="0.2" max="0.88" step="0.02" value={draft.overlayOpacity} onChange={(e) => setDraft({ ...draft, overlayOpacity: Number(e.target.value) })} className="w-full accent-[#101820]" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Start Date (Optional)</label>
                <input type="date" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">End Date (Optional)</label>
                <input type="date" value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-xs" />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} className="accent-[#101820]" />
              <span>Active slide</span>
            </label>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-slate-300 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="button" onClick={() => saveMutation.mutate()} className="px-5 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">Save Slide</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

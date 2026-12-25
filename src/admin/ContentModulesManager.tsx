import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, Upload, Copy, Plus } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import type {
  AdminRole,
  AdminUser,
  Catalog,
  Certificate,
  Exhibition,
  MediaItem,
  NewsletterSubscriber,
  SiteSettings,
} from '../lib/types';
import { formatDate } from '../lib/utils';
import { useUiStore } from '../store/uiStore';
import { SafeImage } from '../components/SafeImage';

export type ContentTab =
  | 'exhibitions'
  | 'certificates'
  | 'catalogs'
  | 'newsletter'
  | 'media'
  | 'settings'
  | 'users';

export function ContentModulesManager({ tab }: { tab: ContentTab }) {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  if (tab === 'exhibitions') return <ExhibitionsTab qc={qc} pushToast={pushToast} />;
  if (tab === 'certificates') return <CertificatesTab qc={qc} pushToast={pushToast} />;
  if (tab === 'catalogs') return <CatalogsTab qc={qc} pushToast={pushToast} />;
  if (tab === 'newsletter') return <NewsletterTab qc={qc} pushToast={pushToast} />;
  if (tab === 'media') return <MediaTab qc={qc} pushToast={pushToast} />;
  if (tab === 'users') return <UsersTab qc={qc} pushToast={pushToast} />;
  return <SettingsTab qc={qc} pushToast={pushToast} />;
}

function ExhibitionsTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const [form, setForm] = useState({ title: '', country: '', location: '', venue: '', hallBooth: '', startDate: '', endDate: '', description: '', image: '', externalLink: '' });
  const { data } = useQuery({ queryKey: ['admin-exhibitions'], queryFn: () => apiRequest<{ items: Exhibition[] }>('/api/admin/exhibitions') });

  const createMut = useMutation({
    mutationFn: () => apiRequest('/api/admin/exhibitions', { method: 'POST', body: JSON.stringify({ ...form, gallery: [], isFeaturedAnnouncement: false, active: true }) }),
    onSuccess: () => {
      pushToast('Exhibition created.');
      setForm({ title: '', country: '', location: '', venue: '', hallBooth: '', startDate: '', endDate: '', description: '', image: '', externalLink: '' });
      qc.invalidateQueries({ queryKey: ['admin-exhibitions'] });
      qc.invalidateQueries({ queryKey: ['public-exhibitions'] });
    },
    onError: (e) => pushToast(e instanceof Error ? e.message : 'Failed.', 'error'),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/exhibitions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-exhibitions'] });
      qc.invalidateQueries({ queryKey: ['public-exhibitions'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Exhibitions &amp; Events</h1>
      <div className="bg-white border border-slate-200 p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#101820]">Add Exhibition</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="Event Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="City / Location *" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="Country *" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="Venue *" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input placeholder="Hall / Booth" value={form.hallBooth} onChange={(e) => setForm({ ...form, hallBooth: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="Image URL or /uploads/..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
        </div>
        <textarea rows={2} placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-xs" />
        <button type="button" onClick={() => createMut.mutate()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer"><Plus className="w-3.5 h-3.5" />Add Event</button>
      </div>
      <div className="bg-white border border-slate-200 divide-y divide-slate-100">
        {(data?.items || []).map((ex) => (
          <div key={ex.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#101820]">{ex.title}</p>
              <p className="text-xs text-slate-500">{ex.venue}, {ex.location}, {ex.country} · {formatDate(ex.startDate)} – {formatDate(ex.endDate)}</p>
            </div>
            <button type="button" onClick={() => delMut.mutate(ex.id)} aria-label={`Delete ${ex.title}`} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CertificatesTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const [form, setForm] = useState({ name: '', issuingOrganization: '', scope: '', pdfUrl: '', thumbnail: '', issueDate: '', expiryDate: '' });
  const { data } = useQuery({ queryKey: ['admin-certificates'], queryFn: () => apiRequest<{ items: Certificate[] }>('/api/admin/certificates') });

  const createMut = useMutation({
    mutationFn: () => apiRequest('/api/admin/certificates', { method: 'POST', body: JSON.stringify({ ...form, active: true, displayOrder: (data?.items.length || 0) + 1 }) }),
    onSuccess: () => {
      pushToast('Certificate added.');
      setForm({ name: '', issuingOrganization: '', scope: '', pdfUrl: '', thumbnail: '', issueDate: '', expiryDate: '' });
      qc.invalidateQueries({ queryKey: ['admin-certificates'] });
      qc.invalidateQueries({ queryKey: ['public-certificates'] });
    },
    onError: (e) => pushToast(e instanceof Error ? e.message : 'Failed.', 'error'),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/certificates/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-certificates'] });
      qc.invalidateQueries({ queryKey: ['public-certificates'] });
    },
  });

  const uploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const up = await uploadFile('/api/admin/upload', file, form.name || 'Certificate PDF');
    setForm((f) => ({ ...f, pdfUrl: up.url }));
    pushToast('PDF uploaded.');
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Certificates &amp; Docs</h1>
      <div className="bg-white border border-slate-200 p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="Certificate Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="Issuing Organization *" value={form.issuingOrganization} onChange={(e) => setForm({ ...form, issuingOrganization: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="Applicable Scope *" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
        </div>
        <div className="flex flex-wrap gap-2">
          <input placeholder="PDF URL *" value={form.pdfUrl} onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })} className="flex-1 px-3 py-2 border border-slate-300 text-xs" />
          <label className="px-3 py-2 bg-slate-100 border border-slate-300 text-xs font-semibold cursor-pointer">
            Upload PDF
            <input type="file" accept=".pdf" onChange={uploadPdf} className="hidden" />
          </label>
          <button type="button" onClick={() => createMut.mutate()} className="px-4 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">Add Certificate</button>
        </div>
      </div>
      <div className="bg-white border border-slate-200 divide-y divide-slate-100">
        {(data?.items || []).map((c) => (
          <div key={c.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#101820]">{c.name}</p>
              <p className="text-xs text-slate-500">{c.issuingOrganization} · {c.scope}</p>
            </div>
            <button type="button" onClick={() => delMut.mutate(c.id)} aria-label={`Delete ${c.name}`} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CatalogsTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const [form, setForm] = useState({ title: '', edition: '', year: new Date().getFullYear(), description: '', coverImage: '', pdfUrl: '', isCurrent: true });
  const { data } = useQuery({ queryKey: ['admin-catalogs'], queryFn: () => apiRequest<{ items: Catalog[] }>('/api/admin/catalogs') });

  const createMut = useMutation({
    mutationFn: () => apiRequest('/api/admin/catalogs', { method: 'POST', body: JSON.stringify({ ...form, year: Number(form.year), active: true }) }),
    onSuccess: () => {
      pushToast('Catalog added.');
      setForm({ title: '', edition: '', year: new Date().getFullYear(), description: '', coverImage: '', pdfUrl: '', isCurrent: false });
      qc.invalidateQueries({ queryKey: ['admin-catalogs'] });
      qc.invalidateQueries({ queryKey: ['public-catalogs'] });
    },
    onError: (e) => pushToast(e instanceof Error ? e.message : 'Failed.', 'error'),
  });

  const setCurrent = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/catalogs/${id}`, { method: 'PUT', body: JSON.stringify({ isCurrent: true }) }),
    onSuccess: () => {
      pushToast('Updated current catalog edition.');
      qc.invalidateQueries({ queryKey: ['admin-catalogs'] });
      qc.invalidateQueries({ queryKey: ['public-catalogs'] });
    },
  });

  const delMut = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/catalogs/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-catalogs'] });
      qc.invalidateQueries({ queryKey: ['public-catalogs'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Downloadable Catalogs</h1>
      <div className="bg-white border border-slate-200 p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input placeholder="Catalog Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input placeholder="Edition Name *" value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
          <input type="number" placeholder="Year *" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="px-3 py-2 border border-slate-300 text-xs font-mono" />
        </div>
        <div className="flex flex-wrap gap-2">
          <input placeholder="PDF URL *" value={form.pdfUrl} onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })} className="flex-1 px-3 py-2 border border-slate-300 text-xs" />
          <label className="px-3 py-2 bg-slate-100 border border-slate-300 text-xs font-semibold cursor-pointer">
            Upload PDF
            <input type="file" accept=".pdf" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const up = await uploadFile('/api/admin/upload', file, form.title || 'Catalog');
              setForm((f) => ({ ...f, pdfUrl: up.url }));
              pushToast('Catalog PDF uploaded.');
            }} className="hidden" />
          </label>
          <button type="button" onClick={() => createMut.mutate()} className="px-4 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">Save Catalog</button>
        </div>
      </div>
      <div className="bg-white border border-slate-200 divide-y divide-slate-100">
        {(data?.items || []).map((cat) => (
          <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-[#101820]">{cat.title} ({cat.year})</p>
              <p className="text-xs text-slate-500">{cat.edition} {cat.isCurrent ? '· Current Edition' : ''}</p>
            </div>
            <div className="flex items-center gap-2">
              {!cat.isCurrent && (
                <button type="button" onClick={() => setCurrent.mutate(cat.id)} className="px-3 py-1.5 border border-slate-300 text-xs font-semibold cursor-pointer">Set Current</button>
              )}
              <button type="button" onClick={() => delMut.mutate(cat.id)} aria-label={`Delete ${cat.title}`} className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewsletterTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const { data } = useQuery({ queryKey: ['admin-newsletter'], queryFn: () => apiRequest<{ items: NewsletterSubscriber[] }>('/api/admin/newsletter') });
  const delMut = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/newsletter/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      pushToast('Subscriber removed.');
      qc.invalidateQueries({ queryKey: ['admin-newsletter'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Newsletter Subscribers</h1>
      <div className="bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F4F5F7] border-b border-slate-200 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Subscribed</th>
              <th className="px-4 py-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(data?.items || []).length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-500">No subscribers yet.</td></tr>
            ) : (data?.items || []).map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium">{s.email}</td>
                <td className="px-4 py-3 text-xs">{s.active ? 'Active (Consent)' : 'Unsubscribed'}</td>
                <td className="px-4 py-3 text-xs font-mono tabular-nums text-slate-500">{formatDate(s.subscribedAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => delMut.mutate(s.id)} aria-label={`Remove ${s.email}`} className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MediaTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const { data } = useQuery({ queryKey: ['admin-media'], queryFn: () => apiRequest<{ items: MediaItem[] }>('/api/admin/media') });
  const delMut = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/admin/media/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      pushToast('Media deleted.');
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadFile('/api/admin/upload', file);
      pushToast('File uploaded to media library.');
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Media Library</h1>
        <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">
          <Upload className="w-4 h-4" />
          Upload File
          <input type="file" accept="image/*,.pdf" onChange={handleUpload} className="hidden" />
        </label>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {(data?.items || []).map((m) => (
          <div key={m.id} className="bg-white border border-slate-200 overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-[#F4F5F7]">
              {m.mimeType.startsWith('image/') ? (
                <SafeImage src={m.url} alt={m.altText || m.originalName} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[#174D82]">PDF</div>
              )}
            </div>
            <div className="p-3 space-y-2">
              <p className="text-xs font-medium truncate text-[#101820]">{m.originalName}</p>
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(m.url);
                    pushToast('Asset URL copied.');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#174D82] cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  Copy URL
                </button>
                <button type="button" onClick={() => delMut.mutate(m.id)} aria-label={`Delete ${m.originalName}`} className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const { data } = useQuery({ queryKey: ['admin-settings'], queryFn: () => apiRequest<SiteSettings>('/api/admin/settings') });
  const [form, setForm] = useState<SiteSettings | null>(null);

  useEffect(() => {
    if (data && !form) setForm(data);
  }, [data]);

  const saveMut = useMutation({
    mutationFn: () => apiRequest('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) }),
    onSuccess: () => {
      pushToast('Site settings saved.');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['public-settings'] });
      qc.invalidateQueries({ queryKey: ['public-slides'] });
    },
    onError: (e) => pushToast(e instanceof Error ? e.message : 'Save failed.', 'error'),
  });

  if (!form) return <div className="text-sm text-slate-500">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Site &amp; Company Settings</h1>
        <button type="button" onClick={() => saveMut.mutate()} className="px-5 py-2.5 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">
          Save All Settings
        </button>
      </div>

      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#101820]">Company Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Company Name</label>
            <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Public Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Number (blank hides button)</label>
            <input value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Factory Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#101820]">Hero Slider &amp; Homepage Announcement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Autoplay Interval (ms)</label>
            <input type="number" value={form.sliderSettings.autoplayMs} onChange={(e) => setForm({ ...form, sliderSettings: { ...form.sliderSettings, autoplayMs: Number(e.target.value) } })} className="w-full px-3 py-2 border border-slate-300 text-sm font-mono" />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input type="checkbox" checked={form.announcement.enabled} onChange={(e) => setForm({ ...form, announcement: { ...form.announcement, enabled: e.target.checked } })} className="accent-[#101820]" />
              <span>Show top announcement banner</span>
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">Announcement Text</label>
            <input value={form.announcement.text} onChange={(e) => setForm({ ...form, announcement: { ...form.announcement, text: e.target.value } })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#101820]">Homepage Sections Visibility</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold">
          {(Object.keys(form.homepageSections) as Array<keyof SiteSettings['homepageSections']>).map((key) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.homepageSections[key]}
                onChange={(e) => setForm({ ...form, homepageSections: { ...form.homepageSections, [key]: e.target.checked } })}
                className="accent-[#101820]"
              />
              <span className="capitalize">{key.replace('show', '')}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function UsersTab({ qc, pushToast }: { qc: ReturnType<typeof useQueryClient>; pushToast: (m: string, t?: 'success' | 'error') => void }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' as AdminRole });
  const { data } = useQuery({ queryKey: ['admin-users'], queryFn: () => apiRequest<{ items: AdminUser[] }>('/api/admin/users') });

  const createMut = useMutation({
    mutationFn: () => apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify({ ...form, active: true }) }),
    onSuccess: () => {
      pushToast('Admin user created.');
      setForm({ name: '', email: '', password: '', role: 'editor' });
      qc.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (e) => pushToast(e instanceof Error ? e.message : 'Unable to create user.', 'error'),
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Admin Users &amp; Roles</h1>
      <div className="bg-white border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
        <input placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
        <input type="password" placeholder="Password (8+)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 border border-slate-300 text-xs" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })} className="px-3 py-2 border border-slate-300 text-xs bg-white">
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
          <option value="super_admin">Super Admin</option>
        </select>
        <button type="button" onClick={() => createMut.mutate()} className="px-4 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold cursor-pointer">Add User</button>
      </div>
      <div className="bg-white border border-slate-200 divide-y divide-slate-100">
        {(data?.items || []).map((u) => (
          <div key={u.id} className="p-4 flex items-center justify-between gap-4 text-sm">
            <div>
              <p className="font-semibold text-[#101820]">{u.name}</p>
              <p className="text-xs text-slate-500">{u.email}</p>
            </div>
            <span className="text-xs font-mono text-[#174D82]">{u.role}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

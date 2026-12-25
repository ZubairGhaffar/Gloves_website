import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileDown } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { ContactMessage, CustomManufacturingRequest, QuoteRequest, QuoteStatus } from '../lib/types';
import { formatDate } from '../lib/utils';
import { useUiStore } from '../store/uiStore';

const QUOTE_STATUSES: QuoteStatus[] = ['New', 'Under Review', 'Quotation Sent', 'Accepted', 'Closed'];
const MESSAGE_STATUSES: ContactMessage['status'][] = ['New', 'Read', 'Replied', 'Archived'];

export function InquiriesManager({ mode }: { mode: 'quotes' | 'custom' | 'messages' }) {
  const qc = useQueryClient();
  const pushToast = useUiStore((s) => s.pushToast);

  const quotesQ = useQuery({
    queryKey: ['admin-quotes'],
    queryFn: () => apiRequest<{ items: QuoteRequest[] }>('/api/admin/quotes'),
    enabled: mode === 'quotes',
  });

  const customQ = useQuery({
    queryKey: ['admin-custom'],
    queryFn: () => apiRequest<{ items: CustomManufacturingRequest[] }>('/api/admin/custom-inquiries'),
    enabled: mode === 'custom',
  });

  const msgQ = useQuery({
    queryKey: ['admin-messages'],
    queryFn: () => apiRequest<{ items: ContactMessage[] }>('/api/admin/messages'),
    enabled: mode === 'messages',
  });

  const updateQuote = useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuoteStatus }) =>
      apiRequest(`/api/admin/quotes/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      pushToast('Quotation status updated.');
      qc.invalidateQueries({ queryKey: ['admin-quotes'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  const updateCustom = useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuoteStatus }) =>
      apiRequest(`/api/admin/custom-inquiries/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      pushToast('Custom inquiry status updated.');
      qc.invalidateQueries({ queryKey: ['admin-custom'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  const updateMsg = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContactMessage['status'] }) =>
      apiRequest(`/api/admin/messages/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      pushToast('Message status updated.');
      qc.invalidateQueries({ queryKey: ['admin-messages'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
  });

  if (mode === 'quotes') {
    const items = quotesQ.data?.items || [];
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Quotation Requests</h1>
          <p className="text-sm text-slate-600">Review wholesale buyer quote submissions and manage order workflow statuses.</p>
        </div>
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
            No quotation requests have been submitted yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((q) => (
              <div key={q.id} className="bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#174D82] tabular-nums">{q.referenceNumber} · {formatDate(q.createdAt)}</p>
                    <h2 className="font-display text-2xl font-bold text-[#101820]">{q.companyName} — {q.fullName}</h2>
                    <p className="text-xs text-slate-500">{q.email} · {q.phone} · {q.country}</p>
                  </div>
                  <select
                    aria-label={`Status for ${q.referenceNumber}`}
                    value={q.status}
                    onChange={(e) => updateQuote.mutate({ id: q.id, status: e.target.value as QuoteStatus })}
                    className="px-3 py-2 border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {QUOTE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p><strong>Est. Quantity:</strong> {q.estimatedOrderQuantity} {q.deliveryDestination ? `· Port: ${q.deliveryDestination}` : ''}</p>
                  {q.additionalRequirements && <p><strong>Notes:</strong> {q.additionalRequirements}</p>}
                  {q.attachmentUrl && (
                    <a href={`${q.attachmentUrl}?download=1`} className="inline-flex items-center gap-1 text-[#174D82] font-semibold mt-1">
                      <FileDown className="w-3.5 h-3.5" />
                      Download Attachment ({q.attachmentName || 'file'})
                    </a>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-t border-slate-200">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="py-2 pr-3">SKU</th>
                        <th className="py-2 pr-3">Product</th>
                        <th className="py-2 pr-3">Variant</th>
                        <th className="py-2 text-right">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {q.items.map((item, i) => (
                        <tr key={i}>
                          <td className="py-2 pr-3 font-mono text-[#174D82]">{item.sku}</td>
                          <td className="py-2 pr-3 font-medium">{item.name}</td>
                          <td className="py-2 pr-3 text-slate-500">{[item.size, item.color].filter(Boolean).join(' / ') || '—'}</td>
                          <td className="py-2 text-right font-mono tabular-nums">{item.quantity.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (mode === 'custom') {
    const items = customQ.data?.items || [];
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Custom Manufacturing Inquiries</h1>
          <p className="text-sm text-slate-600">OEM & private-label glove specifications submitted via the multi-step form.</p>
        </div>
        {items.length === 0 ? (
          <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
            No custom manufacturing inquiries yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((c) => (
              <div key={c.id} className="bg-white border border-slate-200 p-5 sm:p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#174D82] tabular-nums">{c.referenceNumber} · {formatDate(c.createdAt)}</p>
                    <h2 className="font-display text-2xl font-bold text-[#101820]">{c.companyName} — {c.gloveCategory}</h2>
                    <p className="text-xs text-slate-500">{c.contactName} · {c.email} · {c.phone} · {c.country}</p>
                  </div>
                  <select
                    value={c.status}
                    onChange={(e) => updateCustom.mutate({ id: c.id, status: e.target.value as QuoteStatus })}
                    className="px-3 py-2 border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {QUOTE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-slate-700">
                  <p><strong>Material:</strong> {c.preferredMaterial}</p>
                  <p><strong>Color:</strong> {c.color}</p>
                  <p><strong>Sizes:</strong> {c.sizeRange}</p>
                  <p><strong>Stitching:</strong> {c.stitching}</p>
                  <p><strong>Finishing:</strong> {c.leatherFinishing}</p>
                  <p><strong>Est. Qty:</strong> {c.estimatedOrderQuantity}</p>
                  <p><strong>Branding:</strong> {c.customBranding || 'None'}</p>
                  <p><strong>Packaging:</strong> {c.packagingRequirements}</p>
                </div>
                <p className="text-xs text-slate-600"><strong>Design Notes:</strong> {c.designRequirements}</p>
                {c.referenceFileUrl && (
                  <a href={`${c.referenceFileUrl}?download=1`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#174D82]">
                    <FileDown className="w-3.5 h-3.5" />
                    Download Reference ({c.referenceFileName || 'file'})
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const messages = msgQ.data?.items || [];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Contact Messages</h1>
        <p className="text-sm text-slate-600">Inquiries sent from the public Contact Us page.</p>
      </div>
      {messages.length === 0 ? (
        <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          No contact messages received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="bg-white border border-slate-200 p-5 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#101820]">{m.subject}</h2>
                  <p className="text-xs text-slate-500">
                    {m.name} ({m.email}) {m.company ? `· ${m.company}` : ''} {m.country ? `· ${m.country}` : ''} · {formatDate(m.createdAt)}
                  </p>
                </div>
                <select
                  value={m.status}
                  onChange={(e) => updateMsg.mutate({ id: m.id, status: e.target.value as ContactMessage['status'] })}
                  className="px-3 py-1.5 border border-slate-300 text-xs font-semibold bg-white"
                >
                  {MESSAGE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-100">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

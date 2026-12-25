import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';
import type { DashboardSummary, OutboxEmail } from '../lib/types';
import { formatDate } from '../lib/utils';

export function DashboardOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiRequest<DashboardSummary>('/api/admin/dashboard'),
  });

  const { data: outboxData } = useQuery({
    queryKey: ['admin-outbox'],
    queryFn: () => apiRequest<{ items: OutboxEmail[] }>('/api/admin/outbox'),
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-24 bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const metrics = [
    { label: 'Total Products', value: data.totalProducts, sub: `${data.publishedProducts} published`, tab: 'products' },
    { label: 'Active Categories', value: data.activeCategories, sub: 'Live in navigation', tab: 'categories' },
    { label: 'Featured Products', value: data.featuredProducts, sub: 'Homepage carousel', tab: 'products' },
    { label: 'New Quotations', value: data.newQuotes, sub: 'Awaiting review', tab: 'quotes' },
    { label: 'Custom Inquiries', value: data.pendingCustomInquiries, sub: 'Pending OEM specs', tab: 'custom' },
    { label: 'Unread Messages', value: data.unreadMessages, sub: 'Contact inbox', tab: 'messages' },
    { label: 'Newsletter List', value: data.newsletterSubscribers, sub: 'Active consent', tab: 'newsletter' },
    { label: 'Hero Slides', value: data.totalSlides, sub: `${data.catalogs} catalogs · ${data.certificates} docs`, tab: 'slides' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Dashboard Overview</h1>
        <p className="text-sm text-slate-600 mt-1">
          Live counts pulled directly from your database. No placeholder analytics are displayed.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onNavigate(m.tab)}
            className="text-left bg-white border border-slate-200 hover:border-[#174D82] p-5 transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-slate-500">{m.label}</p>
            <p className="font-mono text-3xl font-bold text-[#101820] tabular-nums mt-2">{m.value}</p>
            <p className="text-[11px] text-slate-500 mt-1">{m.sub}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h2 className="font-display text-xl font-bold text-[#101820]">Recent Activity</h2>
          </div>
          {data.recentActivity.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No recent submissions or edits recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.recentActivity.map((act) => (
                <li key={act.id} className="px-5 py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#101820] truncate">{act.title}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{act.detail}</p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                    {formatDate(act.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#101820]">Notification Outbox</h2>
            <span className="text-[11px] text-slate-500">SMTP / Local Log</span>
          </div>
          {(outboxData?.items || []).length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              Email notifications triggered by quotes, custom inquiries, and contact forms appear here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {(outboxData?.items || []).slice(0, 8).map((mail) => (
                <li key={mail.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#101820] truncate">{mail.subject}</p>
                    <span className="text-[10px] font-mono uppercase text-[#174D82] shrink-0">{mail.mode}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">To: {mail.to}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

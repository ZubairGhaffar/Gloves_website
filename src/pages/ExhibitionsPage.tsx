import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, ExternalLink, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Exhibition } from '../lib/types';
import { formatDateRange, isSafeHref } from '../lib/utils';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

export function ExhibitionsPage() {
  const [galleryEvent, setGalleryEvent] = useState<Exhibition | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['public-exhibitions'],
    queryFn: () => apiRequest<{ items: Exhibition[] }>('/api/exhibitions'),
  });

  const all = data?.items || [];
  const upcoming = all.filter((e) => e.status === 'upcoming');
  const past = all.filter((e) => e.status === 'past');

  const renderEvent = (ex: Exhibition) => (
    <article key={ex.id} className="bg-white border border-slate-200 overflow-hidden flex flex-col md:flex-row">
      <div className="md:w-80 aspect-[4/3] md:aspect-auto bg-[#101820] shrink-0">
        <SafeImage src={ex.image} alt={ex.title} fallbackLabel={ex.location} />
      </div>
      <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#174D82] mb-1.5">
            {ex.status === 'upcoming' ? 'Upcoming Exhibition' : 'Past Exhibition'}
          </p>
          <h3 className="font-display text-3xl font-bold text-[#101820] leading-tight">{ex.title}</h3>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {formatDateRange(ex.startDate, ex.endDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {ex.venue}, {ex.location}, {ex.country}
            </span>
            {ex.hallBooth && <span className="font-medium text-[#101820]">{ex.hallBooth}</span>}
          </div>
          <p className="mt-4 text-sm text-slate-600 leading-relaxed">{ex.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
          {ex.gallery && ex.gallery.length > 0 && (
            <button
              type="button"
              onClick={() => setGalleryEvent(ex)}
              className="px-4 py-2 bg-[#101820] text-white text-xs font-semibold hover:bg-[#174D82] cursor-pointer"
            >
              View Gallery ({ex.gallery.length})
            </button>
          )}
          {ex.externalLink && isSafeHref(ex.externalLink) && (
            <a
              href={ex.externalLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 text-xs font-semibold text-[#101820] hover:border-[#101820]"
            >
              Official Event Site
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <>
      <DynamicSEO
        title="Exhibitions & Trade Fairs"
        description="Track upcoming and past international safety trade shows attended by WGM Safety Supplies."
      />
      <section className="bg-[#101820] text-white industrial-grid py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'Exhibitions' }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            Exhibitions &amp; International Events
          </h1>
          <p className="mt-2 text-sm text-white/70 max-w-2xl">
            Events are automatically classified as upcoming or past based on scheduled dates managed in the admin dashboard.
          </p>
        </div>
      </section>

      <section className="py-12 space-y-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-56 bg-white border border-slate-200 animate-pulse" />
              <div className="h-56 bg-white border border-slate-200 animate-pulse" />
            </div>
          ) : (
            <>
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101820] mb-6">
                  Upcoming Exhibitions
                </h2>
                {upcoming.length === 0 ? (
                  <p className="text-sm text-slate-500 bg-white border border-slate-200 p-8">
                    No upcoming exhibitions are currently scheduled. Check back soon for trade fair announcements.
                  </p>
                ) : (
                  <div className="space-y-5">{upcoming.map(renderEvent)}</div>
                )}
              </div>

              {past.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101820] mb-6">
                    Past Exhibitions
                  </h2>
                  <div className="space-y-5">{past.map(renderEvent)}</div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {galleryEvent && (
        <div className="fixed inset-0 z-[100] bg-[#101820]/90 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={galleryEvent.title}>
          <div className="relative max-w-4xl w-full bg-white p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-2xl font-bold text-[#101820]">{galleryEvent.title}</h3>
              <button type="button" onClick={() => setGalleryEvent(null)} aria-label="Close gallery" className="p-2 text-slate-600 hover:text-[#101820] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(galleryEvent.gallery || []).map((img, i) => (
                <div key={i} className="aspect-[16/10] bg-[#F4F5F7] overflow-hidden">
                  <SafeImage src={img} alt={`${galleryEvent.title} photo ${i + 1}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

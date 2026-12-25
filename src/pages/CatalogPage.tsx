import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileDown, Eye, X, BookOpen } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Catalog } from '../lib/types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

export function CatalogPage() {
  const [preview, setPreview] = useState<Catalog | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['public-catalogs'],
    queryFn: () => apiRequest<{ items: Catalog[] }>('/api/catalogs'),
  });

  const catalogs = data?.items || [];
  const current = catalogs.find((c) => c.isCurrent) || catalogs[0];
  const archives = catalogs.filter((c) => c.id !== current?.id);

  return (
    <>
      <DynamicSEO
        title="Downloadable Product Catalogs"
        description="Preview and download the latest WGM Safety Supplies industrial safety gloves catalog and previous editions in PDF format."
      />
      <section className="bg-[#101820] text-white industrial-grid py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'Catalogs' }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            Downloadable Product Catalogs
          </h1>
          <p className="mt-2 text-sm text-white/70 max-w-2xl">
            Browse our current export edition online or download PDF files directly for offline procurement reviews.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {isLoading ? (
            <div className="h-80 bg-white border border-slate-200 animate-pulse" />
          ) : !current ? (
            <div className="bg-white border border-slate-200 p-12 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-600">No downloadable catalogs are currently published.</p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-slate-200 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
                <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#101820]">
                  <SafeImage src={current.coverImage} alt={current.title} fallbackLabel={current.edition} />
                </div>
                <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#174D82] mb-2">
                    Current Edition · {current.year}
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#101820] leading-tight">
                    {current.title}
                  </h2>
                  <p className="text-sm font-semibold text-slate-500 mt-1">{current.edition}</p>
                  <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                    {current.description}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a
                      href={`${current.pdfUrl}?download=1`}
                      className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F5B820] hover:bg-[#dca212] text-[#101820] text-sm font-bold"
                    >
                      <FileDown className="w-4 h-4" />
                      Download PDF Catalog
                    </a>
                    <button
                      type="button"
                      onClick={() => setPreview(current)}
                      className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#101820] text-[#101820] text-sm font-semibold hover:bg-[#101820] hover:text-white transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      Preview Online
                    </button>
                  </div>
                </div>
              </div>

              {archives.length > 0 && (
                <div>
                  <h2 className="font-display text-3xl font-bold text-[#101820] mb-6">Previous Editions</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {archives.map((cat) => (
                      <article key={cat.id} className="bg-white border border-slate-200 flex flex-col">
                        <div className="aspect-[16/10] bg-[#101820]">
                          <SafeImage src={cat.coverImage} alt={cat.title} />
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-xs font-mono text-slate-500 tabular-nums">{cat.year} · {cat.edition}</p>
                          <h3 className="font-display text-2xl font-bold text-[#101820] mt-1">{cat.title}</h3>
                          <p className="text-xs text-slate-600 mt-2 flex-1">{cat.description}</p>
                          <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                            <button
                              type="button"
                              onClick={() => setPreview(cat)}
                              className="flex-1 py-2 border border-slate-300 text-xs font-semibold text-[#101820] hover:border-[#101820] cursor-pointer"
                            >
                              Preview
                            </button>
                            <a
                              href={`${cat.pdfUrl}?download=1`}
                              className="flex-1 py-2 text-center bg-[#101820] text-white text-xs font-semibold hover:bg-[#174D82]"
                            >
                              Download
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {preview && (
        <div className="fixed inset-0 z-[100] bg-[#101820]/90 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={preview.title}>
          <div className="bg-white w-full max-w-5xl h-[86vh] flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-bold text-[#101820] truncate">
                {preview.title} — {preview.edition}
              </h3>
              <div className="flex items-center gap-2 shrink-0">
                <a href={`${preview.pdfUrl}?download=1`} className="px-3.5 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold">
                  Download PDF
                </a>
                <button type="button" onClick={() => setPreview(null)} aria-label="Close catalog preview" className="p-2 text-slate-600 hover:text-[#101820] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe src={preview.pdfUrl} title={preview.title} className="w-full flex-1 bg-slate-100" />
          </div>
        </div>
      )}
    </>
  );
}

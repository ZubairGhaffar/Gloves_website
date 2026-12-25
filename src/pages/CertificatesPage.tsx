import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileDown, Eye, X, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Certificate } from '../lib/types';
import { formatDate } from '../lib/utils';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

export function CertificatesPage() {
  const [preview, setPreview] = useState<Certificate | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['public-certificates'],
    queryFn: () => apiRequest<{ items: Certificate[] }>('/api/certificates'),
  });

  const certs = data?.items || [];

  return (
    <>
      <DynamicSEO
        title="Certificates & Quality Standards"
        description="Preview and download WGM Safety Supplies trade memberships, quality manuals, and client-verified safety documentation."
      />
      <section className="bg-[#101820] text-white industrial-grid py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'Certificates' }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            Certificates &amp; Quality Standards
          </h1>
          <p className="mt-2 text-sm text-white/70 max-w-2xl">
            Only approved memberships and verified documentation are published here. Replace sample placeholder PDFs anytime through the admin dashboard.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : certs.length === 0 ? (
            <div className="bg-white border border-slate-200 p-12 text-center">
              <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-600">No certificates have been published yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certs.map((cert) => (
                <article key={cert.id} className="bg-white border border-slate-200 flex flex-col">
                  <div className="aspect-[16/10] bg-[#101820] overflow-hidden">
                    <SafeImage src={cert.thumbnail} alt={cert.name} fallbackLabel={cert.issuingOrganization} />
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs font-medium text-[#174D82] mb-1">{cert.issuingOrganization}</p>
                    <h2 className="font-display text-2xl font-bold text-[#101820] leading-tight">{cert.name}</h2>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed flex-1">{cert.scope}</p>
                    {(cert.issueDate || cert.expiryDate) && (
                      <p className="mt-3 text-xs font-mono text-slate-500 tabular-nums">
                        {cert.issueDate ? `Issued ${formatDate(cert.issueDate)}` : ''}
                        {cert.issueDate && cert.expiryDate ? ' · ' : ''}
                        {cert.expiryDate ? `Expires ${formatDate(cert.expiryDate)}` : ''}
                      </p>
                    )}
                    {cert.verifiedLabel && (
                      <p className="mt-2 text-[11px] text-amber-700 font-medium">{cert.verifiedLabel}</p>
                    )}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreview(cert)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-slate-300 text-xs font-semibold text-[#101820] hover:border-[#101820] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </button>
                      <a
                        href={`${cert.pdfUrl}?download=1`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#101820] hover:bg-[#174D82] text-white text-xs font-semibold"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        PDF
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {preview && (
        <div className="fixed inset-0 z-[100] bg-[#101820]/90 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={preview.name}>
          <div className="bg-white w-full max-w-4xl h-[86vh] flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl font-bold text-[#101820] truncate">{preview.name}</h3>
              <div className="flex items-center gap-2 shrink-0">
                <a href={`${preview.pdfUrl}?download=1`} className="px-3.5 py-2 bg-[#F5B820] text-[#101820] text-xs font-bold">
                  Download PDF
                </a>
                <button type="button" onClick={() => setPreview(null)} aria-label="Close document preview" className="p-2 text-slate-600 hover:text-[#101820] cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe src={preview.pdfUrl} title={preview.name} className="w-full flex-1 bg-slate-100" />
          </div>
        </div>
      )}
    </>
  );
}

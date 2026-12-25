import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Factory, ShieldCheck, Globe2, Award } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { HeroSlide, SiteSettings } from '../lib/types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

export function AboutPage() {
  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest<SiteSettings>('/api/settings'),
  });

  const { data: slideData } = useQuery({
    queryKey: ['public-slides'],
    queryFn: () => apiRequest<{ items: HeroSlide[] }>('/api/slides'),
  });

  const slides = slideData?.items || [];
  const slideImg = (id: string, fallbackIdx: number) =>
    slides.find((s) => s.id === id)?.desktopImage || slides[fallbackIdx]?.desktopImage;

  const memberships = settings?.memberships || [
    { name: 'Sialkot Chamber of Commerce & Industry (SCCI)', description: 'Registered industrial manufacturing and export member.' },
    { name: 'Pakistan Gloves Manufacturers & Exporters Association (PGMEA)', description: 'Industry trade body representation for glove exporters.' },
  ];

  return (
    <>
      <DynamicSEO
        title="About Us & Manufacturing Facility"
        description="Learn about WGM Safety Supplies, a Sialkot-based manufacturer and international exporter of industrial safety gloves and PPE."
      />

      <section className="bg-[#101820] text-white industrial-grid py-14 sm:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'About Us' }]} />
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5B820] mb-3">
                Sialkot, Punjab · Pakistan
              </p>
              <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.03] tracking-tight">
                Industrial Craftsmanship Engineered for Global Export
              </h1>
              <p className="mt-5 text-base text-white/75 leading-relaxed max-w-2xl">
                {settings?.intro ||
                  'WGM Safety Supplies manufactures industrial safety gloves, leather workwear, and custom PPE lines for wholesale distributors and industrial importers worldwide.'}
              </p>
            </div>
            <div className="lg:col-span-5 aspect-[4/3] overflow-hidden border border-white/10">
              <SafeImage
                src={slideImg('slide-6', 5)}
                alt="WGM Safety Supplies stitching and grading line"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Quality */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="border-t-2 border-[#101820] pt-5">
              <Factory className="w-6 h-6 text-[#174D82] mb-3" />
              <h2 className="font-display text-2xl font-bold text-[#101820]">Manufacturing Capabilities</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Cutting, grading, double-lock stitching, cuff binding, and private-label export packing managed inside our Sialkot facility.
              </p>
            </div>
            <div className="border-t-2 border-[#F5B820] pt-5">
              <ShieldCheck className="w-6 h-6 text-[#174D82] mb-3" />
              <h2 className="font-display text-2xl font-bold text-[#101820]">Quality Commitment</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Batch-level inspection of hide consistency, seam reinforcement, sizing accuracy, and packaging integrity prior to dispatch.
              </p>
            </div>
            <div className="border-t-2 border-[#174D82] pt-5">
              <Globe2 className="w-6 h-6 text-[#174D82] mb-3" />
              <h2 className="font-display text-2xl font-bold text-[#101820]">Export Markets</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Structured to support international B2B distributors with FOB/CIF documentation, custom labeling, and reliable container consolidation.
              </p>
            </div>
            <div className="border-t-2 border-slate-300 pt-5">
              <Award className="w-6 h-6 text-[#174D82] mb-3" />
              <h2 className="font-display text-2xl font-bold text-[#101820]">Innovation &amp; OEM</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Continuous pattern refinement across HPPE cut-resistant shells, TPR impact guards, and ergonomic mechanics gloves.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-[#F4F5F7] border-t border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Our Mission</h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              To deliver consistent, durable industrial hand protection backed by transparent material specifications, responsive export communication, and dependable lead times for global trade partners.
            </p>
          </div>
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101820]">Our Vision</h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              To be a long-term manufacturing partner for safety equipment brands and industrial buyers seeking honest specifications, scalable OEM production, and continuous material development.
            </p>
          </div>
        </div>
      </section>

      {/* Trade Memberships */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#174D82] mb-2">
              Registered Trade Bodies
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#101820]">
              Memberships &amp; Industry Standing
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Company history milestones, production figures, and additional achievements can be updated directly by the client once formally verified.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {memberships.map((m, idx) => (
              <div key={idx} className="p-6 border border-slate-200 bg-[#F4F5F7]">
                <h3 className="font-display text-2xl font-bold text-[#101820]">{m.name}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{m.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="aspect-[16/10] overflow-hidden bg-[#101820]">
              <SafeImage src={slideImg('slide-1', 0)} alt="Precision assembly glove craft" />
            </div>
            <div className="aspect-[16/10] overflow-hidden bg-[#101820]">
              <SafeImage src={slideImg('slide-2', 1)} alt="Heavy welding glove fabrication" />
            </div>
            <div className="aspect-[16/10] overflow-hidden bg-[#101820]">
              <SafeImage src={slideImg('slide-4', 3)} alt="Oil and gas impact protection" />
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-3">
            <Link to="/custom-manufacturing" className="inline-flex items-center gap-2 px-6 py-3 bg-[#F5B820] text-[#101820] text-sm font-bold hover:bg-[#dca212]">
              Start Custom OEM Project
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 border border-slate-300 text-[#101820] text-sm font-semibold hover:border-[#101820]">
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

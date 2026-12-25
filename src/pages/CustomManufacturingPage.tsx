import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ArrowRight, ArrowLeft, Upload } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import type { Category } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DynamicSEO } from '../components/DynamicSEO';

const STEPS = ['Glove & Material', 'Construction & Finish', 'Branding & Volume', 'Contact & Submit'];

export function CustomManufacturingPage() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [step, setStep] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const [form, setForm] = useState({
    gloveCategory: 'Assembly Gloves',
    preferredMaterial: '',
    designRequirements: '',
    color: '',
    stitching: 'Standard double stitching',
    fittings: 'Elasticated / Hook-and-loop wrist',
    leatherFinishing: 'Standard drum-dyed finish',
    sizeRange: 'S – 2XL',
    customBranding: '',
    packagingRequirements: '12 pairs polybag · Master export carton',
    estimatedOrderQuantity: '',
    specialRequirements: '',
    referenceFileUrl: '',
    referenceFileName: '',
    contactName: '',
    companyName: '',
    email: '',
    phone: '',
    country: '',
    website: '',
  });

  const { data: catData } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/categories'),
  });

  const categoryOptions = (catData?.items || []).map((c) => c.name);
  const set = (k: keyof typeof form, v: string) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile('/api/upload-attachment', file);
      setForm((p) => ({ ...p, referenceFileUrl: res.url, referenceFileName: res.originalName }));
      pushToast(`Attached ${res.originalName}.`);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const validateStep = (): boolean => {
    setError('');
    if (step === 0) {
      if (!form.gloveCategory.trim() || !form.preferredMaterial.trim() || form.designRequirements.trim().length < 4) {
        setError('Specify glove category, preferred material, and brief design requirements.');
        return false;
      }
    } else if (step === 1) {
      if (!form.color.trim() || !form.sizeRange.trim()) {
        setError('Color and size range are required.');
        return false;
      }
    } else if (step === 2) {
      if (!form.estimatedOrderQuantity.trim()) {
        setError('Provide your estimated order quantity.');
        return false;
      }
    } else if (step === 3) {
      if (!form.contactName.trim() || !form.companyName.trim() || !form.email.includes('@') || !form.phone.trim() || !form.country.trim()) {
        setError('Complete all required business contact fields.');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/api/custom-inquiries', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccessRef(res.referenceNumber);
      pushToast(`Custom manufacturing inquiry ${res.referenceNumber} submitted.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <>
        <DynamicSEO title="Custom Inquiry Received" />
        <div className="max-w-2xl mx-auto px-6 py-24 text-center">
          <CheckCircle2 className="w-12 h-12 text-[#174D82] mx-auto mb-4" />
          <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Inquiry Reference</p>
          <h1 className="font-display text-5xl font-bold text-[#101820] mt-1 tabular-nums">{successRef}</h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            Our manufacturing and sampling engineers have received your custom specification for{' '}
            <strong>{form.gloveCategory}</strong>. We will contact you at <strong>{form.email}</strong> to review materials, sampling timelines, and MOQ.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/products" className="px-6 py-3 bg-[#101820] text-white text-sm font-semibold">
              Explore Standard Range
            </Link>
            <Link to="/" className="px-6 py-3 border border-slate-300 text-[#101820] text-sm font-semibold">
              Back Home
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <DynamicSEO
        title="Custom Glove Manufacturing (OEM)"
        description="Configure private-label industrial safety gloves with custom leather finishing, stitching, fittings, branding, and export packaging."
      />

      <section className="bg-[#101820] text-white industrial-grid py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'Custom Manufacturing' }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            Custom Glove Manufacturing
          </h1>
          <p className="mt-2 text-sm sm:text-base text-white/70 max-w-2xl">
            Define leather grade, stitching, TPR fittings, private-label branding, and packaging in four quick steps.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Progress indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => idx < step && setStep(idx)}
                className={`text-left p-3 border-b-2 transition-colors ${
                  idx === step
                    ? 'border-[#F5B820] bg-white text-[#101820]'
                    : idx < step
                      ? 'border-[#174D82] bg-white/70 text-[#174D82] cursor-pointer'
                      : 'border-slate-200 bg-transparent text-slate-400'
                }`}
              >
                <p className="text-[11px] font-mono tabular-nums">Step 0{idx + 1}</p>
                <p className="text-xs font-semibold mt-0.5 truncate">{label}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
            <input type="text" value={form.website} onChange={(e) => set('website', e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />

            {step === 0 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl font-bold text-[#101820]">01. Glove Category &amp; Material</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cm-cat" className="block text-xs font-semibold text-[#101820] mb-1.5">Glove Category *</label>
                    <select
                      id="cm-cat"
                      value={form.gloveCategory}
                      onChange={(e) => set('gloveCategory', e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#174D82]"
                    >
                      {(categoryOptions.length > 0 ? categoryOptions : ['Assembly Gloves', 'Welding Gloves', 'Oil & Gas Gloves', 'Custom Design']).map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                      <option value="Other / Non-Glove PPE">Other / Non-Glove PPE</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cm-mat" className="block text-xs font-semibold text-[#101820] mb-1.5">Preferred Material *</label>
                    <input
                      id="cm-mat"
                      value={form.preferredMaterial}
                      onChange={(e) => set('preferredMaterial', e.target.value)}
                      placeholder="e.g. Grain goatskin, split cowhide, HPPE knit"
                      className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cm-design" className="block text-xs font-semibold text-[#101820] mb-1.5">Design Requirements *</label>
                  <textarea
                    id="cm-design"
                    rows={4}
                    value={form.designRequirements}
                    onChange={(e) => set('designRequirements', e.target.value)}
                    placeholder="Describe palm reinforcement, cuff length, lining requirements, or reference article numbers..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl font-bold text-[#101820]">02. Construction, Color &amp; Finishing</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cm-color" className="block text-xs font-semibold text-[#101820] mb-1.5">Color Combination *</label>
                    <input id="cm-color" value={form.color} onChange={(e) => set('color', e.target.value)} placeholder="e.g. Charcoal / Safety Gold" className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-size" className="block text-xs font-semibold text-[#101820] mb-1.5">Size Range *</label>
                    <input id="cm-size" value={form.sizeRange} onChange={(e) => set('sizeRange', e.target.value)} placeholder="e.g. S – 2XL / Sizes 7–11" className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-stitch" className="block text-xs font-semibold text-[#101820] mb-1.5">Stitching Specification</label>
                    <input id="cm-stitch" value={form.stitching} onChange={(e) => set('stitching', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-fit" className="block text-xs font-semibold text-[#101820] mb-1.5">Fittings &amp; Cuff</label>
                    <input id="cm-fit" value={form.fittings} onChange={(e) => set('fittings', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                </div>
                <div>
                  <label htmlFor="cm-drum" className="block text-xs font-semibold text-[#101820] mb-1.5">Leather Finishing / Drum Requirements</label>
                  <input id="cm-drum" value={form.leatherFinishing} onChange={(e) => set('leatherFinishing', e.target.value)} placeholder="e.g. Water-repellent drum dyed, soft chrome-tanned, unbleached" className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl font-bold text-[#101820]">03. Branding, Packaging &amp; Volume</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cm-brand" className="block text-xs font-semibold text-[#101820] mb-1.5">Custom Branding / Logo</label>
                    <input id="cm-brand" value={form.customBranding} onChange={(e) => set('customBranding', e.target.value)} placeholder="Heat transfer, woven cuff label, embossed palm..." className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-qty" className="block text-xs font-semibold text-[#101820] mb-1.5">Estimated Order Quantity *</label>
                    <input id="cm-qty" value={form.estimatedOrderQuantity} onChange={(e) => set('estimatedOrderQuantity', e.target.value)} placeholder="e.g. 2,000 – 10,000 pairs" className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                </div>
                <div>
                  <label htmlFor="cm-pack" className="block text-xs font-semibold text-[#101820] mb-1.5">Packaging Requirements</label>
                  <input id="cm-pack" value={form.packagingRequirements} onChange={(e) => set('packagingRequirements', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                </div>
                <div>
                  <label htmlFor="cm-special" className="block text-xs font-semibold text-[#101820] mb-1.5">Special Requirements</label>
                  <textarea id="cm-special" rows={3} value={form.specialRequirements} onChange={(e) => set('specialRequirements', e.target.value)} placeholder="Barcode stickers, header cards, testing notes..." className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101820] mb-1.5">Reference Image or Tech Pack (Optional)</label>
                  <label className="flex items-center gap-3 px-4 py-3 border border-dashed border-slate-300 hover:border-[#174D82] cursor-pointer text-xs text-slate-600">
                    <Upload className="w-4 h-4 text-[#174D82]" />
                    <span>{uploading ? 'Uploading...' : form.referenceFileName || 'Upload JPG, PNG, WebP, or PDF (max 10 MB)'}</span>
                    <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={handleUpload} className="hidden" />
                  </label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <h2 className="font-display text-3xl font-bold text-[#101820]">04. Business Contact Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cm-name" className="block text-xs font-semibold text-[#101820] mb-1.5">Contact Name *</label>
                    <input id="cm-name" value={form.contactName} onChange={(e) => set('contactName', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-comp" className="block text-xs font-semibold text-[#101820] mb-1.5">Company Name *</label>
                    <input id="cm-comp" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-email" className="block text-xs font-semibold text-[#101820] mb-1.5">Email Address *</label>
                    <input id="cm-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="cm-phone" className="block text-xs font-semibold text-[#101820] mb-1.5">Phone *</label>
                    <input id="cm-phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="cm-country" className="block text-xs font-semibold text-[#101820] mb-1.5">Country *</label>
                    <input id="cm-country" value={form.country} onChange={(e) => set('country', e.target.value)} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                </div>
              </div>
            )}

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep((s) => s - 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 border border-slate-300 text-xs font-semibold text-[#101820] hover:bg-slate-100 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#101820] hover:bg-[#174D82] text-white text-xs font-bold cursor-pointer"
                >
                  Next Step
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#F5B820] hover:bg-[#dca212] disabled:opacity-60 text-[#101820] text-xs font-bold cursor-pointer"
                >
                  {submitting ? 'Submitting...' : 'Submit Custom Inquiry'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

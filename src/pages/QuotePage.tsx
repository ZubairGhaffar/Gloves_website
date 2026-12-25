import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Trash2, Minus, Plus, CheckCircle2, Upload, ArrowRight, ClipboardList } from 'lucide-react';
import { apiRequest, uploadFile } from '../lib/api';
import { useQuoteStore } from '../store/quoteStore';
import { useUiStore } from '../store/uiStore';
import { getTotalBasketUnits } from '../lib/utils';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { DynamicSEO } from '../components/DynamicSEO';

const formSchema = z.object({
  fullName: z.string().min(2, 'Full name is required.'),
  companyName: z.string().min(2, 'Company name is required.'),
  email: z.string().email('Enter a valid business email.'),
  phone: z.string().min(5, 'Enter a valid phone number.'),
  country: z.string().min(2, 'Country is required.'),
  estimatedOrderQuantity: z.string().min(1, 'Specify estimated total order quantity.'),
  deliveryDestination: z.string().optional(),
  additionalRequirements: z.string().optional(),
  privacyConsent: z.literal(true, { message: 'Please accept the privacy policy to submit.' }),
  website: z.string().max(0).optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function QuotePage() {
  const { items, updateQuantity, removeItem, clearBasket } = useQuoteStore();
  const pushToast = useUiStore((s) => s.pushToast);
  const [attachment, setAttachment] = useState<{ url: string; name: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const totalUnits = getTotalBasketUnits(items);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      estimatedOrderQuantity: totalUnits > 0 ? `${totalUnits} pairs` : '',
      website: '',
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadFile('/api/upload-attachment', file);
      setAttachment({ url: uploaded.url, name: uploaded.originalName });
      pushToast(`Attached ${uploaded.originalName}.`);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'File upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitError('');
    if (items.length === 0) {
      setSubmitError('Please add at least one product before submitting.');
      return;
    }
    try {
      const res = await apiRequest<{ referenceNumber: string }>('/api/quotes', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          items,
          attachmentUrl: attachment?.url || '',
          attachmentName: attachment?.name || '',
        }),
      });
      setSuccessRef(res.referenceNumber);
      clearBasket();
      pushToast(`Quotation ${res.referenceNumber} submitted successfully.`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed.');
    }
  };

  if (successRef) {
    return (
      <>
        <DynamicSEO title="Quotation Submitted" />
        <div className="max-w-2xl mx-auto px-6 py-24 text-center">
          <CheckCircle2 className="w-12 h-12 text-[#174D82] mx-auto mb-4" />
          <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Reference Number</p>
          <h1 className="font-display text-5xl font-bold text-[#101820] mt-1 tabular-nums">{successRef}</h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            Your B2B quotation request has been saved and routed to the WGM Safety Supplies export sales desk. A confirmation record has been logged for your email address.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/products" className="px-6 py-3 bg-[#101820] text-white text-sm font-semibold hover:bg-[#174D82]">
              Continue Browsing Catalog
            </Link>
            <Link to="/" className="px-6 py-3 border border-slate-300 text-[#101820] text-sm font-semibold hover:bg-white">
              Return Home
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <DynamicSEO
        title="B2B Quotation Basket"
        description="Review your selected industrial safety gloves and submit a wholesale quotation request with no account required."
      />
      <section className="bg-[#101820] text-white industrial-grid py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'Quotation Basket' }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            B2B Quotation Basket
          </h1>
          <p className="mt-2 text-sm text-white/70 max-w-2xl">
            No account or online payment required. Your selected items persist automatically until you submit your export quotation request.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <div className="bg-white border border-slate-200 p-14 text-center max-w-2xl mx-auto">
              <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-4" />
              <h2 className="font-display text-3xl font-bold text-[#101820]">No Products Selected Yet</h2>
              <p className="mt-2 text-sm text-slate-600">
                Browse our industrial glove catalog and add article numbers to build a bulk quotation request.
              </p>
              <Link
                to="/products"
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#F5B820] text-[#101820] text-sm font-bold hover:bg-[#dca212]"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Selected Items */}
              <div className="lg:col-span-6 bg-white border border-slate-200">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-[#101820]">
                    Selected Items ({items.length})
                  </h2>
                  <Link to="/products" className="text-xs font-semibold text-[#174D82] hover:underline">
                    + Add More
                  </Link>
                </div>
                <div className="divide-y divide-slate-200">
                  {items.map((item, idx) => (
                    <div key={`${item.productId}-${item.size}-${item.color}-${idx}`} className="p-5 flex gap-4">
                      <div className="w-20 h-20 bg-[#F4F5F7] shrink-0 overflow-hidden border border-slate-200">
                        <SafeImage src={item.image} alt={item.name} fallbackLabel={item.sku} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-mono text-[#174D82] tabular-nums">{item.sku}</p>
                        <h3 className="text-sm font-semibold text-[#101820]">{item.name}</h3>
                        {(item.size || item.color) && (
                          <p className="text-xs text-slate-500 mt-1">
                            {[item.size, item.color].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-slate-300">
                            <button
                              type="button"
                              onClick={() => updateQuantity(idx, Math.max(1, item.quantity - 50))}
                              aria-label={`Decrease quantity for ${item.name}`}
                              className="p-1.5 hover:bg-slate-100 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              value={item.quantity}
                              onChange={(e) => updateQuantity(idx, Number(e.target.value))}
                              className="w-20 text-center text-xs font-mono tabular-nums py-1.5 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => updateQuantity(idx, item.quantity + 50)}
                              aria-label={`Increase quantity for ${item.name}`}
                              className="p-1.5 hover:bg-slate-100 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            aria-label={`Remove ${item.name}`}
                            className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-6 py-4 bg-[#F4F5F7] border-t border-slate-200 flex items-center justify-between text-sm">
                  <span className="text-slate-600">Total Estimated Quantity</span>
                  <span className="font-mono font-bold text-[#101820] tabular-nums">
                    {totalUnits.toLocaleString()} pairs
                  </span>
                </div>
              </div>

              {/* Submission Form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="lg:col-span-6 bg-white border border-slate-200 p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-display text-2xl font-bold text-[#101820] pb-3 border-b border-slate-100">
                  Buyer &amp; Delivery Details
                </h2>

                <input type="text" {...register('website')} className="hidden" tabIndex={-1} autoComplete="off" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="q-name" className="block text-xs font-semibold text-[#101820] mb-1.5">Full Name *</label>
                    <input id="q-name" {...register('fullName')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="q-company" className="block text-xs font-semibold text-[#101820] mb-1.5">Company Name *</label>
                    <input id="q-company" {...register('companyName')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.companyName && <p className="text-xs text-red-600 mt-1">{errors.companyName.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="q-email" className="block text-xs font-semibold text-[#101820] mb-1.5">Business Email *</label>
                    <input id="q-email" type="email" {...register('email')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="q-phone" className="block text-xs font-semibold text-[#101820] mb-1.5">Phone / WhatsApp *</label>
                    <input id="q-phone" {...register('phone')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="q-country" className="block text-xs font-semibold text-[#101820] mb-1.5">Country *</label>
                    <input id="q-country" {...register('country')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.country && <p className="text-xs text-red-600 mt-1">{errors.country.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="q-est" className="block text-xs font-semibold text-[#101820] mb-1.5">Est. Order Quantity *</label>
                    <input id="q-est" {...register('estimatedOrderQuantity')} placeholder="e.g. 5,000 pairs" className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.estimatedOrderQuantity && <p className="text-xs text-red-600 mt-1">{errors.estimatedOrderQuantity.message}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="q-dest" className="block text-xs font-semibold text-[#101820] mb-1.5">Delivery Port / Destination (Optional)</label>
                  <input id="q-dest" {...register('deliveryDestination')} placeholder="e.g. Hamburg, Rotterdam, Dubai Jebel Ali" className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                </div>

                <div>
                  <label htmlFor="q-notes" className="block text-xs font-semibold text-[#101820] mb-1.5">Additional Requirements</label>
                  <textarea id="q-notes" rows={3} {...register('additionalRequirements')} placeholder="Incoterms (FOB/CIF), custom branding, target delivery window..." className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#101820] mb-1.5">
                    Supporting Attachment (PDF / Image, max 10 MB)
                  </label>
                  <label className="flex items-center gap-3 px-4 py-3 border border-dashed border-slate-300 hover:border-[#174D82] cursor-pointer text-xs text-slate-600">
                    <Upload className="w-4 h-4 text-[#174D82]" />
                    <span>{uploading ? 'Uploading...' : attachment ? attachment.name : 'Choose specification sheet or purchase list'}</span>
                    <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={handleFileChange} className="hidden" />
                  </label>
                </div>

                <div>
                  <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                    <input type="checkbox" {...register('privacyConsent')} className="mt-0.5 accent-[#101820]" />
                    <span>
                      I consent to WGM Safety Supplies storing and reviewing this inquiry strictly to prepare our wholesale quotation per the{' '}
                      <Link to="/privacy" className="text-[#174D82] underline">Privacy Policy</Link>.
                    </span>
                  </label>
                  {errors.privacyConsent && <p className="text-xs text-red-600 mt-1">{errors.privacyConsent.message}</p>}
                </div>

                {submitError && <p className="text-xs font-medium text-red-600">{submitError}</p>}

                <button
                  type="submit"
                  disabled={isSubmitting || uploading}
                  className="w-full py-3.5 bg-[#F5B820] hover:bg-[#dca212] disabled:opacity-60 text-[#101820] text-sm font-bold tracking-wide transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Submitting Quotation Request...' : 'Submit Quotation Request'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

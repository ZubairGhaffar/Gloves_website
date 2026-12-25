import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MapPin, Mail, Clock, Phone, CheckCircle2, MessageCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { SiteSettings } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DynamicSEO } from '../components/DynamicSEO';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  email: z.string().email('Valid email is required.'),
  phone: z.string().optional(),
  company: z.string().optional(),
  country: z.string().optional(),
  subject: z.string().min(2, 'Subject is required.'),
  message: z.string().min(10, 'Message must be at least 10 characters.'),
  website: z.string().max(0).optional(),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const pushToast = useUiStore((s) => s.pushToast);
  const [sent, setSent] = useState(false);
  const [apiError, setApiError] = useState('');

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest<SiteSettings>('/api/settings'),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      subject: searchParams.get('subject') || '',
      website: '',
    },
  });

  const onSubmit = async (values: ContactValues) => {
    setApiError('');
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSent(true);
      reset();
      pushToast('Your message has been sent to our export desk.');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to send message.');
    }
  };

  const mapQuery = encodeURIComponent(
    settings?.mapEmbedQuery || 'Wazirabad Road, Mundair Khurd, Sialkot, Pakistan'
  );
  const whatsappClean = (settings?.whatsapp || '').replace(/[^\d]/g, '');

  return (
    <>
      <DynamicSEO
        title="Contact Us"
        description="Reach the WGM Safety Supplies export sales desk in Sialkot, Pakistan for inquiries, sample orders, and distribution partnerships."
      />
      <section className="bg-[#101820] text-white industrial-grid py-12 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: 'Contact Us' }]} />
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mt-4">
            Contact Export Sales
          </h1>
          <p className="mt-2 text-sm text-white/70 max-w-2xl">
            Reach our Sialkot manufacturing headquarters for bulk quotations, OEM development, samples, or trade fair meetings.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Info & Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 p-6 sm:p-7 space-y-5">
              <h2 className="font-display text-3xl font-bold text-[#101820]">Headquarters &amp; Factory</h2>

              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#174D82] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#101820]">Address</p>
                    <p className="text-slate-600 mt-0.5">
                      {settings?.address || '13 KM, Wazirabad Road, Zenth Street, Mundair Khurd'},{' '}
                      {settings?.city || 'Sialkot, Punjab'}, {settings?.country || 'Pakistan'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#174D82] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#101820]">Email</p>
                    <a href={`mailto:${settings?.email || 'info@zenthent.com'}`} className="text-[#174D82] hover:underline">
                      {settings?.email || 'info@zenthent.com'}
                    </a>
                  </div>
                </div>

                {settings?.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#174D82] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#101820]">Phone</p>
                      <p className="text-slate-600">{settings.phone}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#174D82] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#101820]">Business Hours</p>
                    <p className="text-slate-600">{settings?.businessHours || 'Mon – Sat · 09:00 – 18:00 PKT'}</p>
                  </div>
                </div>
              </div>

              {whatsappClean && (
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#101820] hover:bg-[#174D82] text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#F5B820]" />
                  Chat on WhatsApp
                </a>
              )}
            </div>

            <div className="bg-white border border-slate-200 overflow-hidden aspect-[4/3]">
              <iframe
                title="WGM Safety Supplies Location Map"
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
                loading="lazy"
                className="w-full h-full border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-slate-200 p-6 sm:p-8">
            <h2 className="font-display text-3xl font-bold text-[#101820] mb-2">Send an Inquiry</h2>
            <p className="text-sm text-slate-600 mb-6">
              All inquiries are saved securely and routed to our sales desk.
            </p>

            {sent ? (
              <div className="py-12 text-center border border-slate-200 bg-[#F4F5F7]">
                <CheckCircle2 className="w-10 h-10 text-[#174D82] mx-auto mb-3" />
                <h3 className="font-display text-3xl font-bold text-[#101820]">Message Received</h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                  Thank you for contacting WGM Safety Supplies. A member of our export team will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 px-5 py-2.5 bg-[#101820] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <input type="text" {...register('website')} className="hidden" tabIndex={-1} autoComplete="off" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-semibold text-[#101820] mb-1.5">Full Name *</label>
                    <input id="c-name" {...register('name')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-semibold text-[#101820] mb-1.5">Email Address *</label>
                    <input id="c-email" type="email" {...register('email')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="block text-xs font-semibold text-[#101820] mb-1.5">Phone</label>
                    <input id="c-phone" {...register('phone')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="c-company" className="block text-xs font-semibold text-[#101820] mb-1.5">Company</label>
                    <input id="c-company" {...register('company')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="c-country" className="block text-xs font-semibold text-[#101820] mb-1.5">Country</label>
                    <input id="c-country" {...register('country')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  </div>
                  <div>
                    <label htmlFor="c-subject" className="block text-xs font-semibold text-[#101820] mb-1.5">Subject *</label>
                    <input id="c-subject" {...register('subject')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                    {errors.subject && <p className="text-xs text-red-600 mt-1">{errors.subject.message}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="c-msg" className="block text-xs font-semibold text-[#101820] mb-1.5">Message *</label>
                  <textarea id="c-msg" rows={5} {...register('message')} className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]" />
                  {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message.message}</p>}
                </div>

                {apiError && <p className="text-xs font-medium text-red-600">{apiError}</p>}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-3.5 bg-[#F5B820] hover:bg-[#dca212] disabled:opacity-60 text-[#101820] text-sm font-bold cursor-pointer"
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

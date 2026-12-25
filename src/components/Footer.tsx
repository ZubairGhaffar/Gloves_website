import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Mail, MapPin, ArrowRight } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Category, SiteSettings } from '../lib/types';
import { useUiStore } from '../store/uiStore';
import { BrandMark } from './BrandMark';

export function Footer() {
  const pushToast = useUiStore((s) => s.pushToast);
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [mode, setMode] = useState<'subscribe' | 'unsubscribe'>('subscribe');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: () => apiRequest<SiteSettings>('/api/settings'),
  });

  const { data: catData } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => apiRequest<{ items: Category[] }>('/api/categories'),
  });

  const categories = (catData?.items || []).filter((c) => !c.parentId).slice(0, 10);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ type: 'err', text: 'Enter your business email address.' });
      return;
    }
    if (mode === 'subscribe' && !consent) {
      setFeedback({ type: 'err', text: 'Please confirm consent to receive updates.' });
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'subscribe') {
        await apiRequest('/api/newsletter', {
          method: 'POST',
          body: JSON.stringify({ email: email.trim(), consent: true }),
        });
        setFeedback({ type: 'ok', text: 'Subscribed successfully to Zenth Enterprises updates.' });
        pushToast('Subscribed to newsletter.');
        setEmail('');
        setConsent(false);
      } else {
        await apiRequest('/api/newsletter/unsubscribe', {
          method: 'POST',
          body: JSON.stringify({ email: email.trim() }),
        });
        setFeedback({ type: 'ok', text: 'Your email has been unsubscribed.' });
        setEmail('');
      }
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Unable to process request.' });
    } finally {
      setSubmitting(false);
    }
  };

  const socialEntries = Object.entries(settings?.socialLinks || {}).filter(([, url]) => Boolean(url && url.trim()));

  return (
    <footer className="bg-[#101820] text-white industrial-grid border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-3 space-y-5">
            <Link to="/" aria-label="Zenth Enterprises Home">
              <BrandMark dark />
            </Link>
            <p className="text-sm text-white/65 leading-relaxed max-w-xs">
              {settings?.intro ||
                'Manufacturer and international exporter of industrial safety gloves and personal protective equipment.'}
            </p>
            <div className="space-y-2.5 text-xs text-white/70">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F5B820] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {settings?.address || '13 KM, Wazirabad Road, Zenth Street'}, {settings?.city || 'Sialkot'},{' '}
                  {settings?.country || 'Pakistan'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F5B820] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${settings?.email || 'info@zenthent.com'}`}
                  className="hover:text-[#F5B820] transition-colors"
                >
                  {settings?.email || 'info@zenthent.com'}
                </a>
              </div>
            </div>
            {socialEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {socialEntries.map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold capitalize text-white/70 hover:text-[#F5B820] transition-colors"
                  >
                    {name}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-lg font-bold tracking-wide text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-white/65">
              <li><Link to="/" className="hover:text-[#F5B820] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#F5B820] transition-colors">About Us</Link></li>
              <li><Link to="/custom-manufacturing" className="hover:text-[#F5B820] transition-colors">Custom Manufacturing</Link></li>
              <li><Link to="/exhibitions" className="hover:text-[#F5B820] transition-colors">Exhibitions &amp; Events</Link></li>
              <li><Link to="/certificates" className="hover:text-[#F5B820] transition-colors">Certificates</Link></li>
              <li><Link to="/catalog" className="hover:text-[#F5B820] transition-colors">Downloadable Catalogs</Link></li>
              <li><Link to="/contact" className="hover:text-[#F5B820] transition-colors">Contact Us</Link></li>
              <li><Link to="/quote" className="hover:text-[#F5B820] transition-colors">Quotation Basket</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-lg font-bold tracking-wide text-white mb-4">Glove Categories</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-sm text-white/65">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="hover:text-[#F5B820] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-lg font-bold tracking-wide text-white mb-2">
              Trade &amp; Catalog Updates
            </h3>
            <p className="text-sm text-white/65 leading-relaxed mb-4">
              Receive announcements about new industrial glove releases, catalog editions, and upcoming international exhibitions.
            </p>
            <form onSubmit={handleNewsletter} className="space-y-3" noValidate>
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Business email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="buyer@company.com"
                  className="flex-1 px-3.5 py-2.5 bg-white/5 border border-white/20 text-white placeholder:text-white/40 text-sm focus:outline-none focus:border-[#F5B820]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#F5B820] hover:bg-[#dca212] disabled:opacity-60 text-[#101820] text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  {mode === 'subscribe' ? 'Subscribe' : 'Unsubscribe'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {mode === 'subscribe' && (
                <label className="flex items-start gap-2 text-xs text-white/65 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#F5B820]"
                  />
                  <span>I consent to receive export catalog and trade fair emails from Zenth Enterprises.</span>
                </label>
              )}
              {feedback && (
                <p className={`text-xs ${feedback.type === 'ok' ? 'text-[#F5B820]' : 'text-red-300'}`}>
                  {feedback.text}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setMode((m) => (m === 'subscribe' ? 'unsubscribe' : 'subscribe'));
                }}
                className="text-xs text-white/50 hover:text-white underline underline-offset-2 cursor-pointer"
              >
                {mode === 'subscribe' ? 'Need to unsubscribe?' : 'Back to subscribe'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/50">
          <p>&copy; {new Date().getFullYear()} {settings?.companyName || 'Zenth Enterprises'}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link to="/admin" className="hover:text-[#F5B820] transition-colors">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

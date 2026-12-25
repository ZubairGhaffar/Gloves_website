import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { AdminUser } from '../lib/types';
import { useAuthStore } from '../store/authStore';
import { BrandMark } from '../components/BrandMark';
import { DynamicSEO } from '../components/DynamicSEO';
import { AdminDashboard } from './AdminDashboard';

export function AdminAuthGate() {
  const { user, checked, setSession, clearSession, markChecked } = useAuthStore();
  const [setupRequired, setSetupRequired] = useState(false);
  const [checking, setChecking] = useState(true);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const status = await apiRequest<{ setupRequired: boolean }>('/api/admin/auth/status');
        if (!active) return;
        setSetupRequired(status.setupRequired);
        if (!status.setupRequired) {
          try {
            const me = await apiRequest<{ user: AdminUser }>('/api/admin/auth/me');
            if (active && me.user) setSession(me.user, null);
          } catch {
            if (active) clearSession();
          }
        } else {
          markChecked();
        }
      } catch {
        if (active) markChecked();
      } finally {
        if (active) setChecking(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const endpoint = setupRequired ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const payload = setupRequired ? { name, email, password } : { email, password };
      const res = await apiRequest<{ user: AdminUser; token?: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setSetupRequired(false);
      setSession(res.user, res.token ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking || !checked) {
    return (
      <div className="min-h-screen bg-[#101820] flex items-center justify-center text-white">
        <p className="text-sm text-white/70">Verifying admin session...</p>
      </div>
    );
  }

  if (user) {
    return <AdminDashboard />;
  }

  return (
    <div className="min-h-screen bg-[#101820] industrial-grid flex flex-col justify-center items-center px-4 py-12">
      <DynamicSEO title="Admin Console" />
      <div className="w-full max-w-md bg-white border border-slate-200 p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6 pb-5 border-b border-slate-100">
          <BrandMark />
          {setupRequired ? (
            <ShieldCheck className="w-5 h-5 text-[#174D82]" />
          ) : (
            <Lock className="w-5 h-5 text-slate-400" />
          )}
        </div>

        <h1 className="font-display text-3xl font-bold text-[#101820]">
          {setupRequired ? 'Claim Administrator Account' : 'Admin Dashboard Sign In'}
        </h1>
        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
          {setupRequired
            ? 'No admin account has been configured yet. Create the initial super-administrator account below. Once saved, this one-time setup locks automatically.'
            : 'Sign in to manage hero slides, categories, products, quotation requests, catalogs, and site settings.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {setupRequired && (
            <div>
              <label htmlFor="admin-name" className="block text-xs font-semibold text-[#101820] mb-1">
                Full Name
              </label>
              <input
                id="admin-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Amir Hussain"
                className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
              />
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#101820] mb-1">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zenthent.com"
              className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#101820] mb-1">
              Password {setupRequired && <span className="text-slate-400 font-normal">(min 8 chars)</span>}
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={setupRequired ? 8 : 6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 text-sm focus:outline-none focus:border-[#174D82]"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-[#F5B820] hover:bg-[#dca212] disabled:opacity-60 text-[#101820] text-sm font-bold cursor-pointer"
          >
            {submitting
              ? 'Processing...'
              : setupRequired
                ? 'Create Admin Account'
                : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#101820]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

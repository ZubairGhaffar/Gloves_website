import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  SlidersHorizontal,
  ClipboardList,
  Wrench,
  Mail,
  CalendarDays,
  ShieldCheck,
  BookOpen,
  Users,
  Image as ImageIcon,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { BrandMark } from '../components/BrandMark';
import { DynamicSEO } from '../components/DynamicSEO';
import { DashboardOverview } from './DashboardOverview';
import { ProductsManager } from './ProductsManager';
import { CategoriesManager } from './CategoriesManager';
import { HeroSlidesManager } from './HeroSlidesManager';
import { InquiriesManager } from './InquiriesManager';
import { ContentModulesManager, type ContentTab } from './ContentModulesManager';

type AdminTab = 'overview' | 'products' | 'categories' | 'slides' | 'quotes' | 'custom' | 'messages' | ContentTab;

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'slides', label: 'Hero Slider', icon: SlidersHorizontal },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'quotes', label: 'Quotations', icon: ClipboardList },
  { id: 'custom', label: 'Custom OEM', icon: Wrench },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'exhibitions', label: 'Exhibitions', icon: CalendarDays },
  { id: 'certificates', label: 'Certificates', icon: ShieldCheck },
  { id: 'catalogs', label: 'Catalogs', icon: BookOpen },
  { id: 'newsletter', label: 'Newsletter', icon: Mail },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'users', label: 'Admin Users', icon: Users },
];

export function AdminDashboard() {
  const { user, clearSession } = useAuthStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiRequest('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless
    }
    clearSession();
  };

  const renderContent = () => {
    if (tab === 'overview') return <DashboardOverview onNavigate={(t) => setTab(t as AdminTab)} />;
    if (tab === 'products') return <ProductsManager />;
    if (tab === 'categories') return <CategoriesManager />;
    if (tab === 'slides') return <HeroSlidesManager />;
    if (tab === 'quotes') return <InquiriesManager mode="quotes" />;
    if (tab === 'custom') return <InquiriesManager mode="custom" />;
    if (tab === 'messages') return <InquiriesManager mode="messages" />;
    return <ContentModulesManager tab={tab} />;
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex">
      <DynamicSEO title="Admin Dashboard" />

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-[#101820]/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#101820] text-white flex flex-col shrink-0 transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <BrandMark dark />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F5B820] text-[#101820]'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <div className="px-2 pb-2">
            <p className="font-semibold text-white truncate">{user?.name}</p>
            <p className="text-white/50 truncate">{user?.role}</p>
          </div>
          <Link
            to="/"
            className="w-full flex items-center gap-2 px-3 py-2 text-white/75 hover:bg-white/10 hover:text-white"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-white/75 hover:bg-red-500/20 hover:text-red-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 text-[#101820] hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-medium text-slate-500">
              Admin Console / <strong className="text-[#101820] capitalize">{tab}</strong>
            </span>
          </div>
          <Link to="/" className="text-xs font-semibold text-[#174D82] hover:text-[#101820] whitespace-nowrap">
            Public Storefront
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

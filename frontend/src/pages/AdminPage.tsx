import React, { useEffect, useState } from 'react';
import { ArrowLeft, Image as ImageIcon, Info, LogOut, MapPin, MessageSquareQuote, Package, ShieldCheck, Tags } from 'lucide-react';
import { Link } from '../router/Router';
import { useBakery } from '../context/BakeryContext';
import { getAdminUsername, isSignedIn, signIn, signOut, verifySession } from '../admin/adminAuth';
import { AdminProductsPanel } from '../admin/AdminProductsPanel';
import { AdminCategoriesPanel } from '../admin/AdminCategoriesPanel';
import { AdminServiceAreasPanel } from '../admin/AdminServiceAreasPanel';
import { AdminGalleryPanel } from '../admin/AdminGalleryPanel';
import { AdminTestimonialsPanel } from '../admin/AdminTestimonialsPanel';
import { AdminSecurityPanel } from '../admin/AdminSecurityPanel';
import { PasswordInput } from '../admin/PasswordInput';
import { BrandLogo } from '../components/BrandLogo';

type AdminTab = 'products' | 'categories' | 'areas' | 'gallery' | 'testimonials' | 'security';

const inputClass =
  'w-full bg-[#FFF8EF]/50 border border-[#EADCCB] rounded-xl px-4 py-3 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555] focus:ring-2 focus:ring-[#C89555]/20';
const labelClass = 'block text-[11px] font-bold text-[#3B2118] uppercase tracking-wider mb-1.5';

export const AdminPage = () => {
  const { config } = useBakery();

  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<AdminTab>('products');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!isSignedIn()) {
      setReady(true);
      return;
    }
    verifySession().then((valid) => {
      if (cancelled) return;
      setAuthed(valid);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (toast === '') return;
    const timer = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const result = await signIn(username, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPassword('');
    setAuthed(true);
  };

  const handleSignOut = () => {
    signOut();
    setAuthed(false);
    setUsername('');
    setPassword('');
    setTab('products');
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#FFF8EF] flex items-center justify-center">
        <p className="text-sm font-semibold text-[#3B2118]/60">Loading admin panel...</p>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#FFF8EF] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <BrandLogo
              alt={`${config.brandName} logo`}
              priority
              className="w-16 h-16 sm:w-20 sm:h-20 mb-3 mx-auto"
            />
            <h1 className="font-serif-heading text-2xl font-bold text-[#3B2118]">Admin Panel</h1>
            <p className="text-xs text-[#3B2118]/60 mt-1">{config.brandName}</p>
          </div>

          <form
            onSubmit={handleSignIn}
            className="bg-white rounded-3xl border border-[#EADCCB] shadow-xl p-6 space-y-4"
          >
            <div>
              <label className={labelClass} htmlFor="admin-username">Username</label>
              <input
                id="admin-username"
                className={inputClass}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="admin"
                autoComplete="username"
                autoFocus
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-password">Password</label>
              <PasswordInput
                id="admin-password"
                className={inputClass}
                value={password}
                onChange={setPassword}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>

            {error !== '' && (
              <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full bg-[#3B2118] hover:bg-[#543125] disabled:opacity-60 text-white py-3.5 rounded-full font-bold text-sm transition-colors"
            >
              {busy ? 'Signing in...' : 'Sign in'}
            </button>

            <p className="text-[11px] text-[#3B2118]/55 leading-relaxed text-center">
              Use the admin credentials configured on the server. Ask the site owner if you need them
              reset.
            </p>
          </form>

          <div className="text-center mt-4">
            <Link to="/" className="text-xs font-bold text-[#3B2118]/70 hover:text-[#751F2B]">
              ← Back to website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof Package }[] = [
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'areas', label: 'Service Areas', icon: MapPin },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { id: 'security', label: 'Security', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-[#FFF8EF]">
      <header className="bg-[#3B2118] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo alt={`${config.brandName} logo`} priority className="w-9 h-9" />
            <div>
              <p className="font-serif-heading text-lg font-bold leading-tight">Admin Panel</p>
              <p className="text-[11px] text-[#FFF8EF]/70">
                {config.brandName} · {getAdminUsername()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              View site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-full bg-[#C89555] hover:bg-[#DBA76A] text-[#26140D] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-5 flex items-start gap-2 rounded-2xl border border-[#C89555]/40 bg-[#C89555]/10 px-4 py-3">
          <Info className="w-4 h-4 text-[#C89555] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#3B2118]/75 leading-relaxed">
            Every change here is saved to the bakery database and shows on the live site straight away. Use
            <b> Export</b> in the Products tab whenever you want a backup copy.
          </p>
        </div>

        <nav className="flex flex-wrap gap-2 mb-5">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#3B2118] text-white shadow-sm'
                    : 'bg-white text-[#3B2118] border border-[#EADCCB] hover:border-[#C89555]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {tab === 'products' && (
          <AdminProductsPanel currencySymbol={config.currencySymbol} onToast={setToast} />
        )}
        {tab === 'categories' && <AdminCategoriesPanel onToast={setToast} />}
        {tab === 'areas' && <AdminServiceAreasPanel onToast={setToast} />}
        {tab === 'gallery' && <AdminGalleryPanel onToast={setToast} />}
        {tab === 'testimonials' && <AdminTestimonialsPanel onToast={setToast} />}
        {tab === 'security' && <AdminSecurityPanel onToast={setToast} />}
      </main>
      {toast !== '' && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#3B2118] text-[#FFF8EF] px-5 py-3 rounded-full shadow-2xl border border-[#C89555]/40 text-xs sm:text-sm font-semibold">
          {toast}
        </div>
      )}
    </div>
  );
};

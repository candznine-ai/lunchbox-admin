import React, { useState, useEffect } from 'react';
import { Lock, Unlock, ExternalLink, Sun, Moon, ShieldCheck, Check } from 'lucide-react';
import { INITIAL_MENU_ITEMS, DEFAULT_SETTINGS } from './data/initialData';
import { INITIAL_STANDBY_MENU } from './data/standbyMenuData';
import { INITIAL_REVIEWS, DEFAULT_REVIEWS_CONFIG } from './data/reviewsData';
import { INITIAL_DAILY_BANNERS } from './data/dailyBannersData';
import AdminPanel from './components/AdminPanel';

const STOREFRONT_URL = 'https://candznine-ai.github.io/lunchbox-marketplace/';

// Shared storage keys with lunchbox-marketplace so on https://candznine-ai.github.io
// both hosts seamlessly share live visits, orders, customer numbers, reviews, and menu edits!
const STORAGE_KEYS = {
  items: 'lunchbox_menu_items_v2',
  settings: 'lunchbox_settings_v2',
  orders: 'lunchbox_orders_v2',
  standby: 'lunchbox_standby_menu_v2',
  visits: 'lunchbox_visits_v1',
  reviews: 'lunchbox_reviews_v1',
  reviewsConfig: 'lunchbox_reviews_config_v1',
  dailyBanners: 'lunchbox_daily_banners_v1',
  pin: 'lunchbox_admin_pin_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [savedPin] = useState(() => loadFromStorage(STORAGE_KEYS.pin, '1234'));

  const [items, setItems] = useState(() => loadFromStorage(STORAGE_KEYS.items, INITIAL_MENU_ITEMS));
  const [standbyMenu, setStandbyMenu] = useState(() =>
    loadFromStorage(STORAGE_KEYS.standby, INITIAL_STANDBY_MENU)
  );
  const [settings, setSettings] = useState(() =>
    loadFromStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [orders, setOrders] = useState(() => loadFromStorage(STORAGE_KEYS.orders, []));
  const [visits] = useState(() => loadFromStorage(STORAGE_KEYS.visits, []));
  const [reviews, setReviews] = useState(() =>
    loadFromStorage(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );
  const [reviewsConfig, setReviewsConfig] = useState(() =>
    loadFromStorage(STORAGE_KEYS.reviewsConfig, DEFAULT_REVIEWS_CONFIG)
  );
  const [dailyBanners, setDailyBanners] = useState(() =>
    loadFromStorage(STORAGE_KEYS.dailyBanners, INITIAL_DAILY_BANNERS)
  );
  const [toast, setToast] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.standby, JSON.stringify(standbyMenu));
    } catch {}
  }, [standbyMenu]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {}
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviewsConfig, JSON.stringify(reviewsConfig));
    } catch {}
  }, [reviewsConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dailyBanners, JSON.stringify(dailyBanners));
    } catch {}
  }, [dailyBanners]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(savedPin)) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Code PIN incorrect (PIN par défaut : 1234)');
    }
  };

  const handleSaveItem = (savedItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === savedItem.id);
      return exists ? prev.map((i) => (i.id === savedItem.id ? savedItem : i)) : [savedItem, ...prev];
    });
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleToggleStatus = (id) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: i.status === 'published' ? 'draft' : 'published' } : i
      )
    );
  };

  const handleDuplicateItem = (item) => {
    const copy = {
      ...item,
      id: `item-${Date.now()}`,
      name: `${item.name} (Copie)`,
      status: 'draft',
    };
    setItems((prev) => [copy, ...prev]);
    showToast(`"${copy.name}" créé en brouillon`);
  };

  // ================= OWNER PIN LOCK SCREEN =================
  if (!unlocked) {
    return (
      <div className="min-h-[100dvh] w-full bg-[#0D0A08] text-white relative flex items-center justify-center p-4 overflow-hidden">
        <img
          src="./images/banner-heavy-food.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 scale-105"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(225,56,31,0.22), transparent 60%), linear-gradient(180deg, rgba(13,10,8,0.8) 0%, rgba(13,10,8,0.96) 100%)',
          }}
        />

        <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#181310]/92 backdrop-blur-xl border border-white/12 p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-3">
            <img
              src="./images/lunchbox-logo-light.png"
              alt="LUNCH BOX"
              className="h-16 w-auto object-contain mx-auto"
            />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E1381F]/20 border border-[#E1381F]/40 text-[#FCA5A5] text-[11px] font-bold uppercase tracking-widest">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Host Privé
            </div>
            <h1 className="font-serif-display font-extrabold text-2xl sm:text-3xl text-white">
              Lunchbox Admin Portal
            </h1>
            <p className="text-xs text-[#A8A29E]">
              Accès réservé au propriétaire pour gérer la carte, les brouillons, le Standby Menu et
              WhatsApp.
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#C7BEB4]">
                Code PIN Propriétaire
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="••••"
                autoFocus
                className="w-full px-4 py-3.5 rounded-2xl bg-[#110E0C] border border-white/15 text-center text-lg tracking-[0.5em] font-bold text-white focus:outline-none focus:border-[#FFE135]"
              />
              {pinError && <p className="text-xs text-[#F87171] font-medium">{pinError}</p>}
              <p className="text-[11px] text-[#78716C] text-center">
                Code PIN par défaut : <strong className="text-[#FFE135]">1234</strong>
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#FFE135] keep-dark-ink text-[#14100D] font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition-all cursor-pointer shadow-lg"
            >
              <Unlock className="w-4 h-4" /> Déverrouiller Admin Studio
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 text-center">
            <a
              href={STOREFRONT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C7BEB4] hover:text-[#FFE135] transition-colors"
            >
              Ouvrir le site client Lunchbox <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ================= AUTHENTICATED ADMIN HOST =================
  return (
    <div className="min-h-screen flex flex-col theme-surface bg-[#FBF8F3] text-[#171310] transition-colors duration-300">
      {/* Dedicated Admin Portal Header */}
      <header className="sticky top-0 z-40 bg-[#14100D]/95 backdrop-blur-md border-b border-white/10 text-white">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 h-16 sm:h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src="./images/lunchbox-logo-light.png"
              alt="LUNCH BOX"
              className="h-10 sm:h-12 w-auto object-contain"
            />
            <div className="border-l border-white/15 pl-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1381F] text-white text-[10px] font-extrabold uppercase tracking-widest">
                Admin Host
              </span>
              <p className="text-[11px] text-[#A8A29E] hidden sm:block mt-0.5">
                Console Propriétaire • Indépendante du site client
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <a
              href={STOREFRONT_URL}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-[#FFE135] inline-flex items-center gap-1.5 transition-colors"
            >
              <span className="hidden sm:inline">Site Client Live</span>
              <span className="sm:hidden">Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[#FFE135] flex items-center justify-center cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setUnlocked(false)}
              className="px-3.5 py-2 rounded-full bg-[#1C1917] hover:bg-[#292524] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#FCA5A5]" />
              <span className="hidden sm:inline">Verrouiller</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Studio */}
      <div className="flex-1 w-full">
        <AdminPanel
          items={items}
          onSaveItem={handleSaveItem}
          onDeleteItem={handleDeleteItem}
          onToggleStatus={handleToggleStatus}
          onDuplicateItem={handleDuplicateItem}
          orders={orders}
          visits={visits}
          reviews={reviews}
          reviewsConfig={reviewsConfig}
          onUpdateReviews={setReviews}
          onUpdateReviewsConfig={setReviewsConfig}
          onResetReviews={() => {
            setReviews(INITIAL_REVIEWS);
            setReviewsConfig(DEFAULT_REVIEWS_CONFIG);
          }}
          dailyBanners={dailyBanners}
          onUpdateDailyBanners={setDailyBanners}
          onResetDailyBanners={() => setDailyBanners(INITIAL_DAILY_BANNERS)}
          onUpdateOrderStatus={(orderId, status) =>
            setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)))
          }
          settings={settings}
          onUpdateSettings={setSettings}
          onResetMenu={() => {
            setItems(INITIAL_MENU_ITEMS);
            setSettings(DEFAULT_SETTINGS);
          }}
          onImportMenu={(data) => {
            if (Array.isArray(data.items)) setItems(data.items);
            if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
          }}
          theme={theme}
          standbyMenu={standbyMenu}
          onUpdateStandbyMenu={setStandbyMenu}
          onResetStandbyMenu={() => setStandbyMenu(INITIAL_STANDBY_MENU)}
          onOpenStandbyView={() => window.open(STOREFRONT_URL, '_blank', 'noopener,noreferrer')}
          initialTab="analytics"
        />
      </div>

      {toast && (
        <div className="fixed top-24 right-5 z-50 px-4 py-2.5 rounded-full bg-[#1C1917] text-[#FAF8F4] shadow-lg text-xs font-semibold flex items-center gap-2">
          <Check className="w-3.5 h-3.5 text-[#86EFAC]" /> {toast}
        </div>
      )}
    </div>
  );
}

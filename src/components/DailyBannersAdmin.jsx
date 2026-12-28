import React, { useState } from 'react';
import { Sparkles, Flame, Upload, RotateCcw, CheckCircle2, Power } from 'lucide-react';
import { compressImageFile } from '../utils/format';

export default function DailyBannersAdmin({
  banners,
  currency = 'FCFA',
  onUpdateBanners,
  onResetBanners,
}) {
  const [notice, setNotice] = useState('');

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2200);
  };

  const updateSection = (key, patch) => {
    onUpdateBanners({
      ...banners,
      [key]: { ...banners[key], ...patch },
    });
  };

  const handlePhotoUpload = async (key, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 960, 0.82);
      updateSection(key, { image: dataUrl });
      flash('Banner photo updated!');
    } catch {
      alert('Could not read this image.');
    }
    e.target.value = '';
  };

  const anyEnabled =
    banners.special?.enabled !== false || banners.discount?.enabled !== false;

  const toggleAllBanners = () => {
    const nextState = !anyEnabled;
    onUpdateBanners({
      ...banners,
      special: { ...banners.special, enabled: nextState },
      discount: { ...banners.discount, enabled: nextState },
    });
    flash(nextState ? 'Both banners turned ON.' : 'Both banners turned OFF.');
  };

  return (
    <div className="space-y-6">
      <div className="washi-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display font-bold text-xl">
            Front Banners — Today’s Special & Today’s Discount
          </h2>
          <p className="text-xs text-[#78716C] mt-0.5">
            Turn each banner ON or OFF individually, or customize text, prices, promo code & photos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleAllBanners}
            className={`px-4 py-2 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              anyEnabled
                ? 'bg-[#E1381F] hover:bg-[#C92F19] text-white'
                : 'bg-[#2E7D4F] hover:bg-[#256640] text-white'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{anyEnabled ? 'Turn Both OFF' : 'Turn Both ON'}</span>
          </button>
          <button
            onClick={() => {
              if (window.confirm('Reset daily banners to defaults?')) {
                onResetBanners();
                flash('Daily banners reset.');
              }
            }}
            className="px-3.5 py-2 rounded-full bg-[#FBF0EE] text-[#C83E2B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-2xl bg-[#EEF4EC] border border-[#C9DEC3] text-[#3B5434] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ================= TODAY'S SPECIAL EDITOR ================= */}
        <div className="washi-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#FFE135] keep-dark-ink text-[#14100D] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-serif-display font-bold text-lg">1. Today’s Special</h3>
                <p className="text-[11px] text-[#78716C]">Featured dish spotlight</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = banners.special?.enabled === false;
                updateSection('special', { enabled: next });
                flash(next ? 'Today’s Special turned ON.' : 'Today’s Special turned OFF.');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                banners.special?.enabled !== false
                  ? 'bg-[#2E7D4F] text-white'
                  : 'bg-[#FBF0EE] text-[#C83E2B] border border-[#E1381F]/40'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{banners.special?.enabled !== false ? 'ON (Visible)' : 'OFF (Hidden)'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">Badge</label>
                <input
                  type="text"
                  value={banners.special?.badge || ''}
                  onChange={(e) => updateSection('special', { badge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                  Bouton CTA
                </label>
                <input
                  type="text"
                  value={banners.special?.ctaLabel || ''}
                  onChange={(e) => updateSection('special', { ctaLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                Titre du Spécial
              </label>
              <input
                type="text"
                value={banners.special?.title || ''}
                onChange={(e) => updateSection('special', { title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={banners.special?.subtitle || ''}
                onChange={(e) => updateSection('special', { subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                  Prix spécial ({currency})
                </label>
                <input
                  type="number"
                  value={banners.special?.price || 0}
                  onChange={(e) => updateSection('special', { price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] tabular-nums text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                  Ancien prix barré ({currency})
                </label>
                <input
                  type="number"
                  value={banners.special?.originalPrice || 0}
                  onChange={(e) =>
                    updateSection('special', { originalPrice: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] tabular-nums text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <img
                src={banners.special?.image || './images/lunchbox-rice.jpg'}
                alt="Special"
                className="w-16 h-12 rounded-xl object-cover border border-[#E8E2D6] shrink-0"
              />
              <label className="px-3.5 py-2 rounded-xl bg-[#1C1917] text-[#FAF8F4] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" /> Importer photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload('special', e)}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={banners.special?.image?.startsWith('data:') ? '' : banners.special?.image || ''}
                onChange={(e) => updateSection('special', { image: e.target.value })}
                placeholder="ou coller URL photo..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
              />
            </div>
          </div>
        </div>

        {/* ================= TODAY'S DISCOUNT EDITOR ================= */}
        <div className="washi-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#E1381F] text-white flex items-center justify-center">
                <Flame className="w-4 h-4 fill-current" />
              </span>
              <div>
                <h3 className="font-serif-display font-bold text-lg">2. Today’s Discount</h3>
                <p className="text-[11px] text-[#78716C]">Daily promo & coupon code</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = banners.discount?.enabled === false;
                updateSection('discount', { enabled: next });
                flash(next ? 'Today’s Discount turned ON.' : 'Today’s Discount turned OFF.');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                banners.discount?.enabled !== false
                  ? 'bg-[#2E7D4F] text-white'
                  : 'bg-[#FBF0EE] text-[#C83E2B] border border-[#E1381F]/40'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{banners.discount?.enabled !== false ? 'ON (Visible)' : 'OFF (Hidden)'}</span>
            </button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">Badge</label>
                <input
                  type="text"
                  value={banners.discount?.badge || ''}
                  onChange={(e) => updateSection('discount', { badge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                  Pourcentage / Tag (ex : -20%)
                </label>
                <input
                  type="text"
                  value={banners.discount?.discountTag || ''}
                  onChange={(e) => updateSection('discount', { discountTag: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-extrabold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                Titre de la réduction
              </label>
              <input
                type="text"
                value={banners.discount?.title || ''}
                onChange={(e) => updateSection('discount', { title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                Conditions / Description
              </label>
              <textarea
                rows={2}
                value={banners.discount?.subtitle || ''}
                onChange={(e) => updateSection('discount', { subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                  Code Promo
                </label>
                <input
                  type="text"
                  value={banners.discount?.promoCode || ''}
                  onChange={(e) =>
                    updateSection('discount', { promoCode: e.target.value.toUpperCase() })
                  }
                  placeholder="LUNCH20"
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-extrabold tracking-widest uppercase"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
                  Bouton CTA
                </label>
                <input
                  type="text"
                  value={banners.discount?.ctaLabel || ''}
                  onChange={(e) => updateSection('discount', { ctaLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <img
                src={banners.discount?.image || './images/hero-wok-grill.jpg'}
                alt="Discount"
                className="w-16 h-12 rounded-xl object-cover border border-[#E8E2D6] shrink-0"
              />
              <label className="px-3.5 py-2 rounded-xl bg-[#1C1917] text-[#FAF8F4] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" /> Importer photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoUpload('discount', e)}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={
                  banners.discount?.image?.startsWith('data:') ? '' : banners.discount?.image || ''
                }
                onChange={(e) => updateSection('discount', { image: e.target.value })}
                placeholder="ou coller URL photo..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

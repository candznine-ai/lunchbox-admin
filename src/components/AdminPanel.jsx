import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Copy,
  Globe,
  FileEdit,
  Search,
  MessageCircle,
  Settings,
  ClipboardList,
  UtensilsCrossed,
  Download,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  Zap,
  Flame,
  LayoutGrid,
  BarChart3,
  Star,
  Tag,
  Clock,
} from 'lucide-react';
import { formatPrice, getWhatsAppUrl } from '../utils/format';
import AdminItemModal from './AdminItemModal';
import StandbyMenuEditor from './StandbyMenuEditor';
import AnalyticsCustomersPanel from './AnalyticsCustomersPanel';
import ReviewsAdminPanel from './ReviewsAdminPanel';
import DailyBannersAdmin from './DailyBannersAdmin';

export default function AdminPanel({
  items,
  onSaveItem,
  onDeleteItem,
  onToggleStatus,
  onDuplicateItem,
  orders,
  onUpdateOrderStatus,
  visits = [],
  reviews = [],
  reviewsConfig,
  onUpdateReviews,
  onUpdateReviewsConfig,
  onResetReviews,
  dailyBanners,
  onUpdateDailyBanners,
  onResetDailyBanners,
  settings,
  onUpdateSettings,
  onResetMenu,
  onImportMenu,
  theme,
  standbyMenu,
  onUpdateStandbyMenu,
  onResetStandbyMenu,
  onOpenStandbyView,
  initialTab = 'menu',
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sectionFilter, setSectionFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDefaultStatus, setModalDefaultStatus] = useState('published');
  const [savedNotice, setSavedNotice] = useState('');

  const publishedCount = items.filter((i) => i.status === 'published').length;
  const draftCount = items.filter((i) => i.status === 'draft').length;
  const readyCount = items.filter((i) => i.section === 'ready-to-go').length;
  const heavyCount = items.filter((i) => i.section !== 'ready-to-go').length;

  const filteredItems = items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (sectionFilter !== 'all' && (item.section || 'heavy-food') !== sectionFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        (item.contains || []).some((c) => c.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const openCreateModal = (status = 'published') => {
    setEditingItem(null);
    setModalDefaultStatus(status);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setModalDefaultStatus(item.status);
    setModalOpen(true);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ items, settings }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lunchbox-menu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (Array.isArray(parsed.items)) {
          onImportMenu(parsed);
          notifySaved('Backup imported successfully.');
        }
      } catch {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const notifySaved = (msg = 'Changes saved.') => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <main className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 sm:py-10 space-y-6">
      {/* Studio Header with Authentic Lunchbox Logo */}
      <div className="washi-card rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <img
            src={theme === 'dark' ? './images/lunchbox-logo-light.png' : './images/lunchbox-logo-dark.png'}
            alt={settings.restaurantName}
            className="h-14 w-auto object-contain shrink-0"
          />
          <div className="border-l border-[#E8E2D6] pl-4">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E1381F]">
              Admin Portal • {settings.restaurantName}
            </span>
            <h1 className="font-serif-display font-bold text-2xl sm:text-3xl mt-0.5">
              Menu, Analytics, Reviews & Delivery
            </h1>
            <p className="text-xs sm:text-sm text-[#57534E] mt-0.5">
              Edit dishes, badges, cooking times, drafts, Standby Menu, daily promos, reviews &
              WhatsApp settings.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => openCreateModal('draft')}
            className="px-4 py-2.5 rounded-full bg-[#FAF8F4] border border-[#DED7C9] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <FileEdit className="w-3.5 h-3.5" /> New Draft
          </button>
          <button
            onClick={() => openCreateModal('published')}
            style={{ backgroundColor: '#FFE135', color: '#14100D' }}
            className="px-5 py-2.5 rounded-full font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Plus className="w-4 h-4" /> New Dish
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-[#EEF4EC] border border-[#C9DEC3] text-[#3B5434] font-semibold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {savedNotice}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E8E2D6] pb-4">
        {[
          { id: 'analytics', label: 'Customers & Analytics', icon: BarChart3 },
          { id: 'banners', label: 'Special & Discount', icon: Tag },
          { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
          { id: 'menu', label: `Menu & Drafts (${items.length})`, icon: UtensilsCrossed },
          { id: 'standby', label: 'Standby Menu', icon: LayoutGrid },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
          { id: 'settings', label: 'WhatsApp & Delivery', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={
                active
                  ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                  : undefined
              }
              className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                active ? '' : 'bg-white text-[#57534E] border-[#E8E2D6]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================= TAB: ANALYTICS & CUSTOMERS CRM ================= */}
      {activeTab === 'analytics' && (
        <AnalyticsCustomersPanel
          visits={visits}
          orders={orders}
          currency={settings.currency}
        />
      )}

      {/* ================= TAB: DAILY SPECIAL & DISCOUNT BANNERS ================= */}
      {activeTab === 'banners' && (
        <DailyBannersAdmin
          banners={dailyBanners}
          currency={settings.currency}
          onUpdateBanners={onUpdateDailyBanners}
          onResetBanners={onResetDailyBanners}
        />
      )}

      {/* ================= TAB: REVIEWS CONTROL ================= */}
      {activeTab === 'reviews' && (
        <ReviewsAdminPanel
          reviews={reviews}
          config={reviewsConfig}
          onUpdateReviews={onUpdateReviews}
          onUpdateConfig={onUpdateReviewsConfig}
          onResetReviews={onResetReviews}
        />
      )}

      {/* ================= TAB 1: MENU & DRAFTS ================= */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="washi-card rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                Published (Live)
              </p>
              <p className="font-serif-display font-bold text-3xl mt-1">
                {publishedCount}
              </p>
            </div>
            <div className="washi-card rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E1381F]">
                Drafts
              </p>
              <p className="font-serif-display font-bold text-3xl text-[#E1381F] mt-1">
                {draftCount}
              </p>
            </div>
            <div className="washi-card rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#34D399]">
                01 · Ready To Go
              </p>
              <p className="font-serif-display font-bold text-3xl text-[#34D399] mt-1">
                {readyCount}
              </p>
            </div>
            <div className="washi-card rounded-2xl p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                02 · Heavy Food
              </p>
              <p className="font-serif-display font-bold text-3xl mt-1">
                {heavyCount}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: `All (${items.length})` },
                { id: 'published', label: `Published (${publishedCount})` },
                { id: 'draft', label: `Drafts (${draftCount})` },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  style={
                    statusFilter === f.id
                      ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                      : undefined
                  }
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
                    statusFilter === f.id ? '' : 'bg-white text-[#57534E] border-[#E8E2D6]'
                  }`}
                >
                  {f.label}
                </button>
              ))}

              <span className="w-px h-6 bg-[#E8E2D6] self-center mx-1 hidden sm:block" />

              {[
                { id: 'all', label: 'All Sections' },
                { id: 'ready-to-go', label: '01 · Ready To Go' },
                { id: 'heavy-food', label: '02 · Heavy Food' },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSectionFilter(s.id)}
                  style={
                    sectionFilter === s.id
                      ? { backgroundColor: '#E1381F', color: '#FFFFFF', borderColor: '#E1381F' }
                      : undefined
                  }
                  className={`px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${
                    sectionFilter === s.id ? '' : 'bg-white text-[#57534E] border-[#E8E2D6]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="relative lg:w-64">
              <Search className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#E8E2D6] text-xs focus:outline-none focus:border-[#FFE135]"
              />
            </div>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const isDraft = item.status === 'draft';
              const isReady = item.section === 'ready-to-go';
              return (
                <div
                  key={item.id}
                  className={`washi-card rounded-2xl p-4 flex gap-4 ${
                    isDraft ? 'border-dashed border-[#FFE135]/50' : ''
                  }`}
                >
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#F3EFE6]">
                    <img
                      src={item.image || './images/lunchbox-rice.jpg'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <span
                      style={
                        isDraft
                          ? { backgroundColor: '#FFE135', color: '#14100D' }
                          : { backgroundColor: '#10B981', color: '#0A1611' }
                      }
                      className="absolute bottom-1.5 left-1.5 right-1.5 text-center py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                    >
                      {isDraft ? 'Draft' : 'Live'}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-display font-bold text-lg leading-snug truncate">
                          {item.name}
                        </h3>
                        <span className="tabular-nums font-bold text-xs shrink-0 text-[#FFE135]">
                          {formatPrice(item.price, settings.currency)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span
                          style={
                            isReady
                              ? { backgroundColor: 'rgba(16,185,129,0.16)', color: '#34D399' }
                              : { backgroundColor: 'rgba(225,56,31,0.18)', color: '#FCA5A5' }
                          }
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                        >
                          {isReady ? <Zap className="w-2.5 h-2.5" /> : <Flame className="w-2.5 h-2.5" />}
                          {isReady ? 'Ready To Go' : 'Heavy Food'}
                        </span>

                        {item.badge && (
                          <span
                            style={{ backgroundColor: '#FFE135', color: '#14100D' }}
                            className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                          >
                            {item.badge}
                          </span>
                        )}

                        {item.prepTime && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[10px] font-semibold">
                            <Clock className="w-2.5 h-2.5 text-[#FFE135]" /> {item.prepTime}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      <button
                        onClick={() => openEditModal(item)}
                        style={{ backgroundColor: '#FFE135', color: '#14100D' }}
                        className="px-3 py-1.5 rounded-full text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>

                      <button
                        onClick={() => onToggleStatus(item.id)}
                        className="px-3 py-1.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        {isDraft ? (
                          <>
                            <Globe className="w-3 h-3 text-[#34D399]" /> Publish
                          </>
                        ) : (
                          <>
                            <FileEdit className="w-3 h-3 text-[#78716C]" /> Move to Draft
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => onDuplicateItem(item)}
                        title="Duplicate as draft"
                        className="p-1.5 rounded-full bg-white border border-[#E8E2D6] text-[#57534E] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${item.name}"?`)) {
                            onDeleteItem(item.id);
                          }
                        }}
                        title="Delete"
                        className="p-1.5 rounded-full bg-white border border-[#E8E2D6] text-[#E1381F] cursor-pointer ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB: STANDBY MENU EDITOR ================= */}
      {activeTab === 'standby' && (
        <StandbyMenuEditor
          standbyMenu={standbyMenu}
          onUpdateStandbyMenu={onUpdateStandbyMenu}
          onResetStandbyMenu={onResetStandbyMenu}
          onOpenStandbyView={onOpenStandbyView}
        />
      )}

      {/* ================= TAB 2: ORDERS ================= */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="washi-card rounded-3xl p-12 text-center space-y-2">
              <h3 className="font-serif-display font-bold text-2xl">
                No orders recorded yet
              </h3>
              <p className="text-sm text-[#78716C] max-w-md mx-auto">
                All orders placed via WhatsApp or your secondary channel will be logged here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="washi-card rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums font-bold text-xs px-2.5 py-0.5 rounded-full bg-[#1C1917] text-[#FFE135]">
                        #{ord.id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[11px] font-semibold uppercase">
                        {ord.channel}
                      </span>
                      <span className="text-xs text-[#78716C]">
                        {new Date(ord.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs font-medium">
                      {ord.customer?.name || 'Customer'} • {ord.customer?.phone || '—'}
                      {ord.customer?.address ? ` • ${ord.customer.address}` : ''}
                    </p>
                    <ul className="text-xs text-[#57534E] space-y-0.5">
                      {ord.items.map((it, idx) => (
                        <li key={idx}>
                          • {it.quantity} × <strong>{it.name}</strong>
                          {it.variantLabel ? ` (${it.variantLabel})` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="tabular-nums font-bold text-base">
                      {formatPrice(ord.total, settings.currency)}
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) => onUpdateOrderStatus(ord.id, e.target.value)}
                      className="px-3 py-1.5 rounded-full border border-[#E8E2D6] text-xs font-semibold bg-[#FAF8F4]"
                    >
                      <option value="new">New</option>
                      <option value="preparing">Preparing</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: SETTINGS ================= */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="washi-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF4EC] text-[#2E7D4F] flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-display font-bold text-xl">
                  WhatsApp & Delivery
                </h3>
                <p className="text-xs text-[#78716C]">
                  Configure order reception number and delivery pricing.
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                  WhatsApp Number (country code without +)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  placeholder="e.g. 221771234567"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] tabular-nums text-sm font-semibold focus:outline-none focus:border-[#FFE135]"
                />
                <a
                  href={getWhatsAppUrl(
                    settings.whatsappNumber,
                    `Test order from ${settings.restaurantName}`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold text-[#34D399] hover:underline"
                >
                  Test WhatsApp Link <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    Currency
                  </label>
                  <input
                    type="text"
                    value={settings.currency}
                    onChange={(e) => onUpdateSettings({ ...settings, currency: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    Estimated Delivery
                  </label>
                  <input
                    type="text"
                    value={settings.estimatedDelivery}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, estimatedDelivery: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    Delivery Fee
                  </label>
                  <input
                    type="number"
                    value={settings.deliveryFee}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, deliveryFee: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] tabular-nums text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    Free Delivery Over
                  </label>
                  <input
                    type="number"
                    value={settings.freeDeliveryOver}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, freeDeliveryOver: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] tabular-nums text-sm font-semibold"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] cursor-pointer">
                <span className="text-xs font-semibold">
                  Restaurant currently open for orders
                </span>
                <input
                  type="checkbox"
                  checked={settings.isOpen}
                  onChange={(e) => onUpdateSettings({ ...settings, isOpen: e.target.checked })}
                  className="w-4 h-4 accent-[#E1381F]"
                />
              </label>
            </div>
          </div>

          <div className="space-y-5">
            <div className="washi-card rounded-3xl p-6 space-y-4">
              <div>
                <h3 className="font-serif-display font-bold text-xl">
                  Secondary Channel & Webhook
                </h3>
                <p className="text-xs text-[#78716C]">
                  Connect Instagram, Telegram, Phone, or a delivery webhook (Make, Zapier, n8n).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    Channel
                  </label>
                  <select
                    value={settings.secondaryChannel?.type || 'instagram'}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        secondaryChannel: {
                          ...settings.secondaryChannel,
                          type: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold"
                  >
                    <option value="instagram">Instagram DM</option>
                    <option value="telegram">Telegram</option>
                    <option value="messenger">Messenger</option>
                    <option value="phone">Phone Call</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                    Button Label
                  </label>
                  <input
                    type="text"
                    value={settings.secondaryChannel?.label || ''}
                    onChange={(e) =>
                      onUpdateSettings({
                        ...settings,
                        secondaryChannel: {
                          ...settings.secondaryChannel,
                          label: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                  Channel URL or Phone Number
                </label>
                <input
                  type="text"
                  value={settings.secondaryChannel?.value || ''}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      secondaryChannel: {
                        ...settings.secondaryChannel,
                        value: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#78716C] mb-1">
                  Delivery Webhook URL (JSON, Optional)
                </label>
                <input
                  type="url"
                  value={settings.webhookUrl || ''}
                  onChange={(e) => onUpdateSettings({ ...settings, webhookUrl: e.target.value })}
                  placeholder="https://hook.eu1.make.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
                />
              </div>

              <button
                onClick={() => notifySaved('Settings saved.')}
                style={{ backgroundColor: '#FFE135', color: '#14100D' }}
                className="w-full py-3 rounded-full font-extrabold text-xs cursor-pointer"
              >
                Save Settings
              </button>
            </div>

            <div className="washi-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-semibold text-xs">JSON Backup</h4>
                <p className="text-[11px] text-[#78716C]">Export or restore your full menu.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleExportJson}
                  className="px-3.5 py-2 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export
                </button>
                <label className="px-3.5 py-2 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold cursor-pointer">
                  Import
                  <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
                </label>
                <button
                  onClick={() => {
                    if (window.confirm('Reset the Lunchbox menu to defaults?')) {
                      onResetMenu();
                      notifySaved('Menu reset to defaults.');
                    }
                  }}
                  className="px-3.5 py-2 rounded-full bg-[#FBF0EE] text-[#C83E2B] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Item Editor Modal */}
      <AdminItemModal
        isOpen={modalOpen}
        initialItem={editingItem}
        defaultStatus={modalDefaultStatus}
        currency={settings.currency}
        onClose={() => setModalOpen(false)}
        onSave={(item) => {
          onSaveItem(item);
          notifySaved(
            item.status === 'draft'
              ? `"${item.name}" saved as draft.`
              : `"${item.name}" published to the menu.`
          );
        }}
      />
    </main>
  );
}

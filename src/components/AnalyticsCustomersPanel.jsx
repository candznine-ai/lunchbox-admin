import React, { useState, useMemo } from 'react';
import {
  Users,
  Eye,
  ShoppingBag,
  TrendingUp,
  Smartphone,
  Monitor,
  Search,
  Phone,
  MessageCircle,
  MapPin,
  Download,
  ChevronDown,
  ChevronUp,
  Clock,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { formatPrice, getWhatsAppUrl } from '../utils/format';

// Realistic starter analytics & orders preview when no live data exists yet
const SAMPLE_VISITS = [
  { id: 'v-1', timestamp: new Date(Date.now() - 1000 * 60 * 14).toISOString(), device: 'iPhone', browser: 'Safari', section: 'Heavy Food', source: 'Instagram' },
  { id: 'v-2', timestamp: new Date(Date.now() - 1000 * 60 * 42).toISOString(), device: 'Android', browser: 'Chrome', section: 'Standby Menu', source: 'QR Code' },
  { id: 'v-3', timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString(), device: 'iPhone', browser: 'Safari', section: 'Ready To Go', source: 'WhatsApp' },
  { id: 'v-4', timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), device: 'Desktop', browser: 'Chrome', section: 'Heavy Food', source: 'Direct' },
  { id: 'v-5', timestamp: new Date(Date.now() - 1000 * 60 * 320).toISOString(), device: 'Android', browser: 'Chrome', section: 'Ready To Go', source: 'Instagram' },
  { id: 'v-6', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), device: 'iPhone', browser: 'Safari', section: 'Standby Menu', source: 'QR Code' },
  { id: 'v-7', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(), device: 'Android', browser: 'Chrome', section: 'Heavy Food', source: 'Direct' },
];

const SAMPLE_ORDERS = [
  {
    id: 'LB-4821',
    createdAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
    channel: 'whatsapp',
    orderType: 'delivery',
    device: 'iPhone',
    items: [
      { name: 'Lunch Box Riz (Viande, Légumes & Œuf)', variantLabel: 'Grand format', quantity: 1, unitPrice: 3500 },
      { name: 'LB Smoothie Collection', variantLabel: 'LB Smoothie Fraise', quantity: 1, unitPrice: 1500 },
    ],
    subtotal: 5000,
    deliveryFee: 1000,
    total: 6000,
    customer: {
      name: 'Aminata Diallo',
      phone: '221774512098',
      address: 'Almadies, Rue 12',
      paymentMethod: 'Wave',
      notes: 'Sans oignons svp',
    },
    status: 'delivered',
  },
  {
    id: 'LB-4790',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    channel: 'whatsapp',
    orderType: 'delivery',
    device: 'iPhone',
    items: [
      { name: 'LB Noodles Spécial', quantity: 2, unitPrice: 3000 },
      { name: 'Jus de Bissap Maison', quantity: 2, unitPrice: 1000 },
    ],
    subtotal: 8000,
    deliveryFee: 1000,
    total: 9000,
    customer: {
      name: 'Aminata Diallo',
      phone: '221774512098',
      address: 'Almadies, Rue 12',
      paymentMethod: 'Wave',
      notes: '',
    },
    status: 'delivered',
  },
  {
    id: 'LB-4812',
    createdAt: new Date(Date.now() - 1000 * 60 * 115).toISOString(),
    channel: 'whatsapp',
    orderType: 'pickup',
    device: 'Android',
    items: [
      { name: 'Wrap omelette saucisse & fromage', quantity: 1, unitPrice: 3000 },
      { name: 'Gaufre à la saucisse (Waffle Corn Dog)', quantity: 2, unitPrice: 1000 },
    ],
    subtotal: 5000,
    deliveryFee: 0,
    total: 5000,
    customer: {
      name: 'Moussa Ndiaye',
      phone: '221783029144',
      address: 'Plateau, Dakar',
      paymentMethod: 'Orange Money',
      notes: 'Bien chaud',
    },
    status: 'preparing',
  },
];

export default function AnalyticsCustomersPanel({ visits = [], orders = [], currency = 'FCFA' }) {
  const [subTab, setSubTab] = useState('customers'); // 'customers' | 'analytics'
  const [search, setSearch] = useState('');
  const [expandedPhone, setExpandedPhone] = useState(null);
  const [showDemo, setShowDemo] = useState(true);

  const effectiveVisits = visits.length > 0 ? visits : showDemo ? SAMPLE_VISITS : [];
  const effectiveOrders = orders.length > 0 ? orders : showDemo ? SAMPLE_ORDERS : [];
  const isUsingDemo = visits.length === 0 && orders.length === 0 && showDemo;

  // Build Customer CRM directory grouped by phone number (or name fallback)
  const customers = useMemo(() => {
    const map = new Map();

    effectiveOrders.forEach((ord) => {
      const rawPhone = (ord.customer?.phone || '').trim();
      const normalizedPhone = rawPhone.replace(/[^\d+]/g, '');
      const key = normalizedPhone || (ord.customer?.name || 'Client anonyme').toLowerCase();

      if (!map.has(key)) {
        map.set(key, {
          key,
          name: ord.customer?.name || 'Client',
          phone: rawPhone || 'Non renseigné',
          addresses: new Set(),
          paymentMethods: new Set(),
          orders: [],
          totalSpent: 0,
          itemCounts: {},
          lastOrderAt: ord.createdAt,
        });
      }

      const entry = map.get(key);
      if (ord.customer?.name && entry.name === 'Client') entry.name = ord.customer.name;
      if (ord.customer?.address) entry.addresses.add(ord.customer.address);
      if (ord.customer?.paymentMethod) entry.paymentMethods.add(ord.customer.paymentMethod);
      entry.orders.push(ord);
      entry.totalSpent += Number(ord.total) || 0;
      if (new Date(ord.createdAt) > new Date(entry.lastOrderAt)) {
        entry.lastOrderAt = ord.createdAt;
      }

      (ord.items || []).forEach((it) => {
        entry.itemCounts[it.name] = (entry.itemCounts[it.name] || 0) + (it.quantity || 1);
      });
    });

    return Array.from(map.values())
      .map((c) => {
        const favoriteDish =
          Object.entries(c.itemCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
        return {
          ...c,
          addresses: Array.from(c.addresses),
          paymentMethods: Array.from(c.paymentMethods),
          favoriteDish,
          orders: c.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        };
      })
      .sort((a, b) => b.totalSpent - a.totalSpent);
  }, [effectiveOrders]);

  const filteredCustomers = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.addresses.some((a) => a.toLowerCase().includes(q)) ||
        c.favoriteDish.toLowerCase().includes(q)
    );
  }, [customers, search]);

  // Visiting Analytics Metrics
  const stats = useMemo(() => {
    const totalVisits = effectiveVisits.length;
    const totalOrders = effectiveOrders.length;
    const totalRevenue = effectiveOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const avgOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
    const conversion = totalVisits > 0 ? Math.min(100, Math.round((totalOrders / totalVisits) * 100)) : 0;

    // Device breakdown
    const devices = { iPhone: 0, Android: 0, Desktop: 0 };
    effectiveVisits.forEach((v) => {
      if (v.device === 'iPhone') devices.iPhone++;
      else if (v.device === 'Android') devices.Android++;
      else devices.Desktop++;
    });

    // Section interest breakdown
    const sections = {};
    effectiveVisits.forEach((v) => {
      const sec = v.section || 'Menu';
      sections[sec] = (sections[sec] || 0) + 1;
    });

    // Traffic sources
    const sources = {};
    effectiveVisits.forEach((v) => {
      const src = v.source || 'Direct';
      sources[src] = (sources[src] || 0) + 1;
    });

    // Top ordered dishes
    const dishTotals = {};
    effectiveOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        dishTotals[it.name] = (dishTotals[it.name] || 0) + (it.quantity || 1);
      });
    });
    const topDishes = Object.entries(dishTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return {
      totalVisits,
      totalOrders,
      totalRevenue,
      avgOrder,
      conversion,
      devices,
      sections: Object.entries(sections).sort((a, b) => b[1] - a[1]),
      sources: Object.entries(sources).sort((a, b) => b[1] - a[1]),
      topDishes,
    };
  }, [effectiveVisits, effectiveOrders]);

  const exportCustomersCsv = () => {
    const header = ['Nom', 'Telephone', 'Commandes', 'Total Depense', 'Plat Favori', 'Adresses', 'Derniere Commande'];
    const rows = customers.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      c.orders.length,
      c.totalSpent,
      `"${c.favoriteDish.replace(/"/g, '""')}"`,
      `"${c.addresses.join(' | ').replace(/"/g, '""')}"`,
      `"${new Date(c.lastOrderAt).toLocaleString('fr-FR')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lunchbox-clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Demo Notice Banner (only when no real visits/orders recorded yet) */}
      {isUsingDemo && (
        <div className="p-3.5 rounded-2xl bg-[#FFF4B8]/15 border border-[#FFE135]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="flex items-center gap-2 font-medium text-[#E7E0D6]">
            <Sparkles className="w-4 h-4 text-[#FFE135] shrink-0" />
            Aperçu avec données exemples — dès que vos clients visitent et commandent sur le site,
            leurs vrais numéros, visites et historiques apparaîtront automatiquement ici.
          </span>
          <button
            onClick={() => setShowDemo(false)}
            className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            Masquer démo
          </button>
        </div>
      )}

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="washi-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Visites Totales
            </span>
            <Eye className="w-4 h-4 text-[#FFE135]" />
          </div>
          <p className="font-serif-display font-extrabold text-3xl mt-1.5 tabular-nums">
            {stats.totalVisits}
          </p>
          <p className="text-[11px] text-[#78716C] mt-1">
            Taux de conversion : <strong>{stats.conversion}%</strong>
          </p>
        </div>

        <div className="washi-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Clients Enregistrés
            </span>
            <Users className="w-4 h-4 text-[#34D399]" />
          </div>
          <p className="font-serif-display font-extrabold text-3xl mt-1.5 tabular-nums">
            {customers.length}
          </p>
          <p className="text-[11px] text-[#78716C] mt-1">
            Numéros & historiques collectés
          </p>
        </div>

        <div className="washi-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Commandes
            </span>
            <ShoppingBag className="w-4 h-4 text-[#E1381F]" />
          </div>
          <p className="font-serif-display font-extrabold text-3xl mt-1.5 tabular-nums">
            {stats.totalOrders}
          </p>
          <p className="text-[11px] text-[#78716C] mt-1">
            Panier moyen : <strong className="tabular-nums">{formatPrice(stats.avgOrder, currency)}</strong>
          </p>
        </div>

        <div className="washi-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
              Chiffre d’Affaires
            </span>
            <TrendingUp className="w-4 h-4 text-[#FFE135]" />
          </div>
          <p className="font-serif-display font-extrabold text-2xl sm:text-3xl mt-1.5 tabular-nums">
            {formatPrice(stats.totalRevenue, currency)}
          </p>
          <p className="text-[11px] text-[#78716C] mt-1">Total commandes enregistrées</p>
        </div>
      </div>

      {/* Sub-Tabs: Customer Directory & History vs Visiting Analytics */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setSubTab('customers')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
              subTab === 'customers'
                ? 'bg-[#FFE135] keep-dark-ink text-[#14100D] border-[#FFE135]'
                : 'bg-white text-[#57534E] border-[#E8E2D6]'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Clients, Numéros & Historique ({customers.length})
          </button>
          <button
            onClick={() => setSubTab('analytics')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
              subTab === 'analytics'
                ? 'bg-[#FFE135] keep-dark-ink text-[#14100D] border-[#FFE135]'
                : 'bg-white text-[#57534E] border-[#E8E2D6]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Analyse des Visites ({stats.totalVisits})
          </button>
        </div>

        {customers.length > 0 && (
          <button
            onClick={exportCustomersCsv}
            className="px-4 py-2 rounded-full bg-[#1C1917] text-[#FAF8F4] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#FFE135]" /> Exporter Clients (CSV / Excel)
          </button>
        )}
      </div>

      {/* ================= SUB-TAB 1: CUSTOMER CRM & ORDER HISTORY ================= */}
      {subTab === 'customers' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom, numéro de téléphone, quartier..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white border border-[#E8E2D6] text-xs focus:outline-none focus:border-[#FFE135]"
            />
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="washi-card rounded-3xl p-12 text-center space-y-2">
              <h3 className="font-serif-display font-bold text-xl">Aucun client trouvé</h3>
              <p className="text-xs text-[#78716C]">
                Les numéros de téléphone et historiques de commande de chaque client s’afficheront ici.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredCustomers.map((client) => {
                const isOpen = expandedPhone === client.key;
                const cleanDigits = client.phone.replace(/[^\d]/g, '');
                return (
                  <div key={client.key} className="washi-card rounded-2xl overflow-hidden">
                    <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-serif-display font-extrabold text-lg leading-none">
                            {client.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFE135] keep-dark-ink text-[#14100D] text-[11px] font-extrabold tabular-nums">
                            <Phone className="w-3 h-3" /> {client.phone}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[11px] font-semibold">
                            {client.orders.length} commande{client.orders.length > 1 ? 's' : ''}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#78716C]">
                          {client.addresses.length > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#E1381F]" />
                              {client.addresses[0]}
                            </span>
                          )}
                          <span>
                            Plat favori : <strong className="text-[#1C1917]">{client.favoriteDish}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Dernière :{' '}
                            {new Date(client.lastOrderAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <div className="text-right mr-2">
                          <span className="block text-[10px] uppercase tracking-wider text-[#78716C]">
                            Total dépensé
                          </span>
                          <span className="tabular-nums font-extrabold text-base">
                            {formatPrice(client.totalSpent, currency)}
                          </span>
                        </div>

                        {cleanDigits && (
                          <a
                            href={getWhatsAppUrl(
                              cleanDigits,
                              `Bonjour ${client.name} ! Merci pour votre fidélité chez LUNCH BOX 🍱`
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-full bg-[#2E7D4F] hover:bg-[#256640] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}

                        <button
                          onClick={() => setExpandedPhone(isOpen ? null : client.key)}
                          className="px-3.5 py-2 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Historique</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Full Order History for this Customer */}
                    {isOpen && (
                      <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#E8E2D6] bg-[#FAF8F4] space-y-2.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                          Historique complet des commandes ({client.orders.length})
                        </p>
                        {client.orders.map((ord) => (
                          <div
                            key={ord.id}
                            className="p-3.5 rounded-xl bg-white border border-[#E8E2D6] flex flex-col sm:flex-row justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="tabular-nums font-extrabold px-2 py-0.5 rounded bg-[#1C1917] text-[#FFE135]">
                                  #{ord.id}
                                </span>
                                <span className="text-[#78716C]">
                                  {new Date(ord.createdAt).toLocaleString('fr-FR')}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[10px] font-semibold uppercase">
                                  {ord.orderType === 'pickup' ? 'À emporter' : 'Livraison'} •{' '}
                                  {ord.customer?.paymentMethod || 'Cash'}
                                </span>
                              </div>
                              <ul className="text-xs space-y-0.5 pt-1">
                                {(ord.items || []).map((it, i) => (
                                  <li key={i}>
                                    • <strong>{it.quantity} × {it.name}</strong>
                                    {it.variantLabel ? ` (${it.variantLabel})` : ''} —{' '}
                                    <span className="tabular-nums text-[#78716C]">
                                      {formatPrice((it.unitPrice || 0) * (it.quantity || 1), currency)}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                              {ord.customer?.notes && (
                                <p className="text-[11px] italic text-[#78716C]">
                                  Note : “{ord.customer.notes}”
                                </p>
                              )}
                            </div>

                            <div className="sm:text-right shrink-0">
                              <span className="tabular-nums font-extrabold text-sm block">
                                {formatPrice(ord.total, currency)}
                              </span>
                              <span className="text-[11px] text-[#78716C] capitalize">
                                Statut : {ord.status || 'new'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= SUB-TAB 2: CUSTOMER VISITING ANALYTICS ================= */}
      {subTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Devices Breakdown */}
          <div className="lg:col-span-4 washi-card rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#FFE135]" /> Appareils des visiteurs
            </h3>
            <div className="space-y-3">
              {[
                { label: 'iPhone (iOS)', count: stats.devices.iPhone, color: '#FFE135' },
                { label: 'Android', count: stats.devices.Android, color: '#34D399' },
                { label: 'Ordinateur (Desktop)', count: stats.devices.Desktop, color: '#A78BFA' },
              ].map((row) => {
                const pct =
                  stats.totalVisits > 0 ? Math.round((row.count / stats.totalVisits) * 100) : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{row.label}</span>
                      <span className="tabular-nums">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#FAF8F4] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Most Visited Sections & Sources */}
          <div className="lg:col-span-4 washi-card rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C] flex items-center gap-2">
              <Monitor className="w-4 h-4 text-[#E1381F]" /> Sections les plus vues
            </h3>
            <div className="space-y-2.5">
              {stats.sections.map(([sec, count]) => {
                const pct = stats.totalVisits > 0 ? Math.round((count / stats.totalVisits) * 100) : 0;
                return (
                  <div key={sec} className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{sec}</span>
                    <span className="tabular-nums px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] font-bold">
                      {count} visites ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E8E2D6] space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Provenance (Sources)
              </p>
              <div className="flex flex-wrap gap-2">
                {stats.sources.map(([src, count]) => (
                  <span
                    key={src}
                    className="px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold"
                  >
                    {src} • <strong>{count}</strong>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Top Ordered Dishes */}
          <div className="lg:col-span-4 washi-card rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#34D399]" /> Plats les plus commandés
            </h3>
            {stats.topDishes.length === 0 ? (
              <p className="text-xs text-[#78716C]">Aucune donnée de vente pour le moment.</p>
            ) : (
              <div className="space-y-2.5">
                {stats.topDishes.map(([dish, qty], i) => (
                  <div key={dish} className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold truncate">
                      <span className="text-[#FFE135] mr-1.5 font-extrabold">#{i + 1}</span>
                      {dish}
                    </span>
                    <span className="tabular-nums px-2.5 py-0.5 rounded-full bg-[#1C1917] text-[#FFE135] font-bold shrink-0">
                      {qty} vendu{qty > 1 ? 's' : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Live Visit Log */}
          <div className="lg:col-span-12 washi-card rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#FFE135]" /> Journal détaillé des visites récentes
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E8E2D6] text-[#78716C] uppercase text-[10px]">
                    <th className="py-2 pr-4">Date & Heure</th>
                    <th className="py-2 pr-4">Appareil</th>
                    <th className="py-2 pr-4">Navigateur</th>
                    <th className="py-2 pr-4">Section consultée</th>
                    <th className="py-2">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E2D6]/60">
                  {effectiveVisits.slice(0, 20).map((v) => (
                    <tr key={v.id}>
                      <td className="py-2.5 pr-4 tabular-nums">
                        {new Date(v.timestamp).toLocaleString('fr-FR')}
                      </td>
                      <td className="py-2.5 pr-4 font-bold">{v.device}</td>
                      <td className="py-2.5 pr-4 text-[#78716C]">{v.browser}</td>
                      <td className="py-2.5 pr-4 font-semibold">{v.section}</td>
                      <td className="py-2.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] font-semibold">
                          {v.source}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

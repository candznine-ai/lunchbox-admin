import React, { useState, useMemo } from 'react';
import {
  Star,
  Check,
  EyeOff,
  Trash2,
  Plus,
  MessageSquare,
  Pin,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

export default function ReviewsAdminPanel({
  reviews = [],
  config,
  onUpdateReviews,
  onUpdateConfig,
  onResetReviews,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'published' | 'pending' | 'hidden'
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRev, setNewRev] = useState({
    name: '',
    dish: '',
    rating: 5,
    comment: '',
    reply: '',
    featured: false,
  });
  const [notice, setNotice] = useState('');

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2200);
  };

  const counts = useMemo(() => {
    const published = reviews.filter((r) => r.status === 'published').length;
    const pending = reviews.filter((r) => r.status === 'pending').length;
    const hidden = reviews.filter((r) => r.status === 'hidden').length;
    const avg =
      published > 0
        ? (
            reviews
              .filter((r) => r.status === 'published')
              .reduce((s, r) => s + (Number(r.rating) || 5), 0) / published
          ).toFixed(1)
        : '—';
    return { published, pending, hidden, avg };
  }, [reviews]);

  const filtered = useMemo(() => {
    return reviews.filter((r) => (filter === 'all' ? true : r.status === filter));
  }, [reviews, filter]);

  const updateReview = (id, patch) => {
    onUpdateReviews(reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const deleteReview = (id) => {
    onUpdateReviews(reviews.filter((r) => r.id !== id));
    flash('Avis supprimé.');
  };

  const handleAddManual = (e) => {
    e.preventDefault();
    if (!newRev.name.trim() || !newRev.comment.trim()) return;
    const item = {
      id: `rev-${Date.now()}`,
      name: newRev.name.trim(),
      dish: newRev.dish.trim(),
      rating: Number(newRev.rating) || 5,
      comment: newRev.comment.trim(),
      reply: newRev.reply.trim(),
      featured: newRev.featured,
      status: 'published',
      createdAt: new Date().toISOString(),
    };
    onUpdateReviews([item, ...reviews]);
    setNewRev({ name: '', dish: '', rating: 5, comment: '', reply: '', featured: false });
    setShowAddForm(false);
    flash('Avis ajouté et publié !');
  };

  return (
    <div className="space-y-6">
      {/* Top Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="washi-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Note Moyenne
          </p>
          <p className="font-serif-display font-extrabold text-3xl mt-1 flex items-center gap-2">
            <span>{counts.avg}</span>
            <Star className="w-5 h-5 text-[#FFE135] fill-[#FFE135]" />
          </p>
        </div>
        <div className="washi-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#34D399]">
            Publiés (Visibles)
          </p>
          <p className="font-serif-display font-extrabold text-3xl mt-1">{counts.published}</p>
        </div>
        <div className="washi-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FFE135]">
            En attente
          </p>
          <p className="font-serif-display font-extrabold text-3xl mt-1">{counts.pending}</p>
        </div>
        <div className="washi-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
            Masqués
          </p>
          <p className="font-serif-display font-extrabold text-3xl mt-1">{counts.hidden}</p>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-2xl bg-[#EEF4EC] border border-[#C9DEC3] text-[#3B5434] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {notice}
        </div>
      )}

      {/* Global Section Controls */}
      <div className="washi-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
            Contrôle global de la section Avis Clients
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowAddForm((v) => !v)}
              className="px-4 py-2 rounded-full bg-[#FFE135] keep-dark-ink text-[#14100D] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter un avis
            </button>
            <button
              onClick={() => {
                if (window.confirm('Réinitialiser les avis par défaut ?')) {
                  onResetReviews();
                  flash('Avis réinitialisés.');
                }
              }}
              className="px-3.5 py-2 rounded-full bg-[#FBF0EE] text-[#C83E2B] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* 3 Master Switches */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] cursor-pointer">
            <div>
              <span className="text-xs font-bold block">Afficher la section Avis</span>
              <span className="text-[11px] text-[#78716C]">Visible en bas du site client</span>
            </div>
            <input
              type="checkbox"
              checked={config.enabled !== false}
              onChange={(e) => onUpdateConfig({ ...config, enabled: e.target.checked })}
              className="w-4 h-4 accent-[#E1381F]"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] cursor-pointer">
            <div>
              <span className="text-xs font-bold block">Autoriser les soumissions</span>
              <span className="text-[11px] text-[#78716C]">Bouton “Laisser un avis” actif</span>
            </div>
            <input
              type="checkbox"
              checked={config.allowSubmissions !== false}
              onChange={(e) => onUpdateConfig({ ...config, allowSubmissions: e.target.checked })}
              className="w-4 h-4 accent-[#E1381F]"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] cursor-pointer">
            <div>
              <span className="text-xs font-bold block">Modération avant publication</span>
              <span className="text-[11px] text-[#78716C]">Valider manuellement chaque nouvel avis</span>
            </div>
            <input
              type="checkbox"
              checked={Boolean(config.requireApproval)}
              onChange={(e) => onUpdateConfig({ ...config, requireApproval: e.target.checked })}
              className="w-4 h-4 accent-[#E1381F]"
            />
          </label>
        </div>

        {/* Editable Section Title & Subtitle */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
              Titre de la section
            </label>
            <input
              type="text"
              value={config.title || ''}
              onChange={(e) => onUpdateConfig({ ...config, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#78716C] mb-1">
              Sous-titre de la section
            </label>
            <input
              type="text"
              value={config.subtitle || ''}
              onChange={(e) => onUpdateConfig({ ...config, subtitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
            />
          </div>
        </div>
      </div>

      {/* Add Manual Testimonial Form */}
      {showAddForm && (
        <form onSubmit={handleAddManual} className="washi-card rounded-2xl p-5 space-y-3">
          <h4 className="font-serif-display font-bold text-lg">
            Ajouter un avis client (WhatsApp / Google / Instagram)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Nom du client *"
              value={newRev.name}
              onChange={(e) => setNewRev({ ...newRev, name: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
            />
            <input
              type="text"
              placeholder="Plat commandé (optionnel)"
              value={newRev.dish}
              onChange={(e) => setNewRev({ ...newRev, dish: e.target.value })}
              className="px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
            />
            <select
              value={newRev.rating}
              onChange={(e) => setNewRev({ ...newRev, rating: Number(e.target.value) })}
              className="px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-bold"
            >
              <option value={5}>★★★★★ (5/5)</option>
              <option value={4}>★★★★☆ (4/5)</option>
              <option value={3}>★★★☆☆ (3/5)</option>
              <option value={2}>★★☆☆☆ (2/5)</option>
              <option value={1}>★☆☆☆☆ (1/5)</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Commentaire du client *"
            value={newRev.comment}
            onChange={(e) => setNewRev({ ...newRev, comment: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
          />
          <input
            type="text"
            placeholder="Votre réponse officielle (optionnel)"
            value={newRev.reply}
            onChange={(e) => setNewRev({ ...newRev, reply: e.target.value })}
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
          />
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={newRev.featured}
                onChange={(e) => setNewRev({ ...newRev, featured: e.target.checked })}
                className="accent-[#FFE135]"
              />
              Épingler comme Top Avis
            </label>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#1C1917] text-[#FAF8F4] text-xs font-bold cursor-pointer"
            >
              Publier l’avis
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `Tous (${reviews.length})` },
          { id: 'published', label: `Publiés (${counts.published})` },
          { id: 'pending', label: `En attente (${counts.pending})` },
          { id: 'hidden', label: `Masqués (${counts.hidden})` },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer ${
              filter === f.id
                ? 'bg-[#FFE135] keep-dark-ink text-[#14100D] border-[#FFE135]'
                : 'bg-white text-[#57534E] border-[#E8E2D6]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Reviews List with Moderation, Pin & Reply Controls */}
      <div className="space-y-3">
        {filtered.map((rev) => (
          <div key={rev.id} className="washi-card rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif-display font-bold text-base">{rev.name}</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'text-[#FFE135] fill-[#FFE135]' : 'text-[#78716C]/30'
                        }`}
                      />
                    ))}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      rev.status === 'published'
                        ? 'bg-[#EEF4EC] text-[#3B5434]'
                        : rev.status === 'pending'
                        ? 'bg-[#FFE135] keep-dark-ink text-[#14100D]'
                        : 'bg-[#FAF8F4] text-[#78716C]'
                    }`}
                  >
                    {rev.status === 'published'
                      ? 'Publié'
                      : rev.status === 'pending'
                      ? 'En attente'
                      : 'Masqué'}
                  </span>
                  {rev.featured && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E1381F] text-white text-[10px] font-bold uppercase">
                      Épinglé
                    </span>
                  )}
                </div>

                {rev.dish && (
                  <p className="text-[11px] font-semibold text-[#78716C]">Plat : {rev.dish}</p>
                )}
                <p className="text-xs sm:text-sm leading-relaxed">“{rev.comment}”</p>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {rev.status !== 'published' && (
                  <button
                    onClick={() => {
                      updateReview(rev.id, { status: 'published' });
                      flash('Avis approuvé et publié !');
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#2E7D4F] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" /> Publier
                  </button>
                )}
                {rev.status === 'published' && (
                  <button
                    onClick={() => updateReview(rev.id, { status: 'hidden' })}
                    className="px-3 py-1.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <EyeOff className="w-3 h-3" /> Masquer
                  </button>
                )}
                <button
                  onClick={() => updateReview(rev.id, { featured: !rev.featured })}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    rev.featured
                      ? 'bg-[#FFE135] keep-dark-ink text-[#14100D] border-[#FFE135]'
                      : 'bg-[#FAF8F4] border-[#E8E2D6]'
                  }`}
                >
                  <Pin className="w-3 h-3" /> {rev.featured ? 'Épinglé' : 'Épingler'}
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`Supprimer l’avis de ${rev.name} ?`)) {
                      deleteReview(rev.id);
                    }
                  }}
                  className="p-1.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-[#C83E2B] hover:bg-[#FBF0EE] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Inline Owner Reply Input */}
            <div className="pt-2 border-t border-[#E8E2D6] flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-[#78716C] shrink-0" />
              <input
                type="text"
                value={rev.reply || ''}
                onChange={(e) => updateReview(rev.id, { reply: e.target.value })}
                placeholder="Écrire une réponse officielle de LUNCH BOX..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

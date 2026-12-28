import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  FileEdit,
  Globe,
  Zap,
  Flame,
  Clock,
  Tag,
} from 'lucide-react';
import { CATEGORIES, ALLERGEN_OPTIONS, BUILTIN_GALLERY } from '../data/initialData';
import { compressImageFile } from '../utils/format';

const BADGE_PRESETS = [
  { label: 'None', value: '' },
  { label: 'Signature', value: 'Signature' },
  { label: 'Chef Choice', value: 'Chef Choice' },
  { label: 'Popular', value: 'Popular' },
  { label: 'Bestseller', value: 'Bestseller' },
  { label: 'Express', value: 'Express' },
  { label: 'Fresh', value: 'Fresh' },
  { label: 'Special', value: 'Special' },
  { label: 'House Made', value: 'House Made' },
];

const PREP_TIME_PRESETS = ['1 min', '3 min', '5 min', '8 min', '10 min', '12 min', '15 min', '20 min'];

const EMPTY_ITEM = {
  id: '',
  name: '',
  section: 'heavy-food',
  category: 'plats',
  price: 1500,
  description: '',
  contains: [],
  allergens: [],
  image: './images/lunchbox-rice.jpg',
  status: 'draft',
  featured: false,
  badge: '',
  prepTime: '10 min',
  variants: [],
};

export default function AdminItemModal({
  isOpen,
  initialItem,
  defaultStatus = 'published',
  currency,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(EMPTY_ITEM);
  const [newIngredient, setNewIngredient] = useState('');
  const [imageTab, setImageTab] = useState('upload');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (initialItem) {
        setForm({
          ...EMPTY_ITEM,
          ...initialItem,
          section: initialItem.section || 'heavy-food',
          contains: initialItem.contains ? [...initialItem.contains] : [],
          allergens: initialItem.allergens ? [...initialItem.allergens] : [],
          variants: initialItem.variants ? initialItem.variants.map((v) => ({ ...v })) : [],
        });
      } else {
        setForm({
          ...EMPTY_ITEM,
          id: `item-${Date.now()}`,
          status: defaultStatus,
        });
      }
      setNewIngredient('');
    }
  }, [isOpen, initialItem, defaultStatus]);

  if (!isOpen) return null;

  const sectionCategories = CATEGORIES.filter(
    (c) => c.id !== 'all' && c.section === form.section
  );

  const handleSectionChange = (newSection) => {
    const firstMatchingCat =
      CATEGORIES.find((c) => c.id !== 'all' && c.section === newSection)?.id || form.category;
    setForm((prev) => ({
      ...prev,
      section: newSection,
      category: firstMatchingCat,
      prepTime: prev.prepTime || (newSection === 'ready-to-go' ? '3 min' : '12 min'),
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      setForm((prev) => ({ ...prev, image: dataUrl }));
    } catch {
      alert('Could not read this image. Please try a JPG or PNG file.');
    } finally {
      setUploading(false);
    }
  };

  const addIngredient = () => {
    const trimmed = newIngredient.trim();
    if (!trimmed) return;
    if (!form.contains.includes(trimmed)) {
      setForm((prev) => ({ ...prev, contains: [...prev.contains, trimmed] }));
    }
    setNewIngredient('');
  };

  const removeIngredient = (idx) => {
    setForm((prev) => ({
      ...prev,
      contains: prev.contains.filter((_, i) => i !== idx),
    }));
  };

  const toggleAllergen = (alg) => {
    setForm((prev) => ({
      ...prev,
      allergens: prev.allergens.includes(alg)
        ? prev.allergens.filter((a) => a !== alg)
        : [...prev.allergens, alg],
    }));
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { label: '', price: prev.price || 1000 }],
    }));
  };

  const updateVariant = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) =>
        i === idx ? { ...v, [field]: field === 'price' ? Number(value) : value } : v
      ),
    }));
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (targetStatus) => {
    if (!form.name.trim()) {
      alert('Please enter a dish name before saving.');
      return;
    }
    const cleanVariants = form.variants.filter((v) => v.label.trim() !== '');
    onSave({
      ...form,
      name: form.name.trim(),
      price: Number(form.price) || 0,
      status: targetStatus || form.status,
      variants: cleanVariants,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#14100D]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92dvh] flex flex-col bg-[#FAF8F4] rounded-3xl border border-[#E8E2D6] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E8E2D6] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="font-serif-display font-bold text-2xl">
              {initialItem ? 'Edit Menu Item' : 'Create New Menu Item'}
            </h2>
            <span
              style={
                form.status === 'published'
                  ? { backgroundColor: '#10B981', color: '#0A1611' }
                  : { backgroundColor: '#FFE135', color: '#14100D' }
              }
              className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase"
            >
              {form.status === 'published' ? 'Published' : 'Draft'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Kitchen Part Selector (High-Contrast Fixed for Dark & Light Mode!) */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C]">
              Menu Section
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSectionChange('ready-to-go')}
                style={
                  form.section === 'ready-to-go'
                    ? {
                        backgroundColor: '#13261E',
                        borderColor: '#10B981',
                        color: '#FFFFFF',
                        boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.35)',
                      }
                    : undefined
                }
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  form.section === 'ready-to-go'
                    ? ''
                    : 'bg-white border-[#E8E2D6] hover:border-[#10B981]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{ backgroundColor: '#10B981', color: '#0A1611' }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  >
                    <Zap className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <p
                      style={form.section === 'ready-to-go' ? { color: '#FFFFFF' } : undefined}
                      className="font-bold text-sm"
                    >
                      01 · Ready To Go
                    </p>
                    <p
                      style={form.section === 'ready-to-go' ? { color: '#A7F3D0' } : undefined}
                      className="text-[11px] text-[#78716C]"
                    >
                      Quick bites, snacks, drinks & sweets
                    </p>
                  </div>
                </div>
                {form.section === 'ready-to-go' && (
                  <span
                    style={{ backgroundColor: '#10B981', color: '#0A1611' }}
                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0"
                  >
                    ✓ Active
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSectionChange('heavy-food')}
                style={
                  form.section === 'heavy-food'
                    ? {
                        backgroundColor: '#2B120E',
                        borderColor: '#E1381F',
                        color: '#FFFFFF',
                        boxShadow: '0 0 0 2px rgba(225, 56, 31, 0.38)',
                      }
                    : undefined
                }
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  form.section === 'heavy-food'
                    ? ''
                    : 'bg-white border-[#E8E2D6] hover:border-[#E1381F]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{ backgroundColor: '#E1381F', color: '#FFFFFF' }}
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  >
                    <Flame className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <p
                      style={form.section === 'heavy-food' ? { color: '#FFFFFF' } : undefined}
                      className="font-bold text-sm"
                    >
                      02 · Heavy Food
                    </p>
                    <p
                      style={form.section === 'heavy-food' ? { color: '#FECACA' } : undefined}
                      className="text-[11px] text-[#78716C]"
                    >
                      Freshly cooked meals made to order
                    </p>
                  </div>
                </div>
                {form.section === 'heavy-food' && (
                  <span
                    style={{ backgroundColor: '#E1381F', color: '#FFFFFF' }}
                    className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase shrink-0"
                  >
                    ✓ Active
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Picture Manager */}
          <div className="p-4 rounded-2xl bg-white border border-[#E8E2D6] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C] flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" /> Dish Photo
              </label>
              <div className="flex gap-1.5">
                {[
                  { id: 'upload', label: 'Upload' },
                  { id: 'gallery', label: 'Gallery' },
                  { id: 'url', label: 'Image URL' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setImageTab(t.id)}
                    style={
                      imageTab === t.id
                        ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                        : undefined
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                      imageTab === t.id ? '' : 'bg-[#FAF8F4] text-[#57534E] border-[#E8E2D6]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 aspect-[4/3] rounded-xl overflow-hidden border border-[#E8E2D6] bg-[#F3EFE6]">
                <img
                  src={form.image || './images/lunchbox-rice.jpg'}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-8">
                {imageTab === 'upload' && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="w-full py-6 px-4 rounded-xl border border-dashed border-[#C8C0B2] bg-[#FAF8F4] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Upload className="w-5 h-5 text-[#FFE135]" />
                      <span className="font-semibold text-xs">
                        {uploading ? 'Optimizing image...' : 'Click to upload a photo from your device'}
                      </span>
                      <span className="text-[11px] text-[#78716C]">JPG, PNG or WebP</span>
                    </button>
                  </>
                )}

                {imageTab === 'gallery' && (
                  <div className="grid grid-cols-4 gap-2">
                    {BUILTIN_GALLERY.map((pic) => (
                      <button
                        key={pic.url}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, image: pic.url }))}
                        className={`aspect-square rounded-lg overflow-hidden border-2 cursor-pointer ${
                          form.image === pic.url ? 'border-[#FFE135]' : 'border-transparent'
                        }`}
                        title={pic.label}
                      >
                        <img src={pic.url} alt={pic.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                {imageTab === 'url' && (
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://example.com/my-dish-photo.jpg"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-medium"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Dish Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Chicken Rice Lunch Box"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED7C9] text-sm font-medium focus:outline-none focus:border-[#FFE135]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED7C9] text-sm font-medium focus:outline-none focus:border-[#FFE135]"
              >
                {sectionCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Price ({currency})
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED7C9] tabular-nums text-sm font-bold focus:outline-none focus:border-[#FFE135]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
                Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe flavors, freshness, and cooking style..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED7C9] text-sm focus:outline-none focus:border-[#FFE135]"
              />
            </div>
          </div>

          {/* ================= DEDICATED BADGE EDITOR (TOP-LEFT PILL) ================= */}
          <div className="p-4 rounded-2xl bg-white border border-[#E8E2D6] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#E1381F]" /> Dish Badge (Top-Left Label)
              </label>
              {form.badge && (
                <span
                  style={{ backgroundColor: '#E1381F', color: '#FFFFFF' }}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                >
                  Preview: {form.badge}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BADGE_PRESETS.map((preset) => {
                const active = (form.badge || '') === preset.value;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, badge: preset.value }))}
                    style={
                      active
                        ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                        : undefined
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      active ? '' : 'bg-[#FAF8F4] text-[#57534E] border-[#E8E2D6]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={form.badge || ''}
              onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
              placeholder="Or type any custom badge (leave empty to hide badge)..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-medium"
            />
          </div>

          {/* ================= DEDICATED COOKING TIME EDITOR (TOP-RIGHT BADGE) ================= */}
          <div className="p-4 rounded-2xl bg-white border border-[#E8E2D6] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FFE135]" /> Cooking / Prep Time (Top-Right Badge)
              </label>
              {form.prepTime && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#171310] text-white text-[11px] font-semibold">
                  <Clock className="w-3 h-3 text-[#FFE135]" /> {form.prepTime}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, prepTime: '' }))}
                style={
                  !form.prepTime
                    ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                    : undefined
                }
                className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                  !form.prepTime ? '' : 'bg-[#FAF8F4] text-[#57534E] border-[#E8E2D6]'
                }`}
              >
                Hide Time
              </button>
              {PREP_TIME_PRESETS.map((t) => {
                const active = form.prepTime === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, prepTime: t }))}
                    style={
                      active
                        ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                        : undefined
                    }
                    className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                      active ? '' : 'bg-[#FAF8F4] text-[#57534E] border-[#E8E2D6]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              value={form.prepTime || ''}
              onChange={(e) => setForm((p) => ({ ...p, prepTime: e.target.value }))}
              placeholder="Or type custom cooking time (e.g. 7–10 min, Ready Now)..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-medium"
            />
          </div>

          {/* Contains / Ingredients */}
          <div className="p-4 rounded-2xl bg-white border border-[#E8E2D6] space-y-3">
            <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C]">
              Ingredients / What It Contains
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newIngredient}
                onChange={(e) => setNewIngredient(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addIngredient();
                  }
                }}
                placeholder="Add an ingredient and press Enter..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs"
              />
              <button
                type="button"
                onClick={addIngredient}
                style={{ backgroundColor: '#FFE135', color: '#14100D' }}
                className="px-4 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {form.contains.length === 0 ? (
                <p className="text-xs text-[#A8A29E] italic">No ingredients added yet.</p>
              ) : (
                form.contains.map((ing, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-medium"
                  >
                    {ing}
                    <button
                      type="button"
                      onClick={() => removeIngredient(idx)}
                      className="text-[#78716C] hover:text-[#E1381F] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Allergens */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C]">
              Allergens & Dietary Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGEN_OPTIONS.map((alg) => {
                const selected = form.allergens.includes(alg);
                return (
                  <button
                    key={alg}
                    type="button"
                    onClick={() => toggleAllergen(alg)}
                    style={
                      selected
                        ? { backgroundColor: '#FFE135', color: '#14100D', borderColor: '#FFE135' }
                        : undefined
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      selected ? '' : 'bg-white text-[#57534E] border-[#E8E2D6]'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {alg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Variants / Sizes */}
          <div className="p-4 rounded-2xl bg-white border border-[#E8E2D6] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#78716C]">
                  Sizes / Variants (Optional)
                </label>
                <p className="text-[11px] text-[#A8A29E]">
                  e.g. Small / Large, or flavor options.
                </p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="px-3 py-1.5 rounded-full bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Variant
              </button>
            </div>

            {form.variants.map((v, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Option name (e.g. Large)"
                  value={v.label}
                  onChange={(e) => updateVariant(idx, 'label', e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] text-xs font-medium"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={v.price}
                  onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                  className="w-28 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E8E2D6] tabular-nums text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() => removeVariant(idx)}
                  className="p-2 rounded-xl border border-[#E8E2D6] text-[#E1381F] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#E8E2D6] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            className="px-5 py-2.5 rounded-full bg-[#FAF8F4] border border-[#DED7C9] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <FileEdit className="w-3.5 h-3.5" /> Save as Draft
          </button>

          <button
            type="button"
            onClick={() => handleSubmit('published')}
            style={{ backgroundColor: '#FFE135', color: '#14100D' }}
            className="px-6 py-2.5 rounded-full font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Globe className="w-3.5 h-3.5" /> Save & Publish
          </button>
        </div>
      </div>
    </div>
  );
}

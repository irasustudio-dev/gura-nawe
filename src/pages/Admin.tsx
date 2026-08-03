import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { PlusCircle, Save, ShieldCheck, Trash2, RefreshCw } from 'lucide-react';
import {
  saveMarketplaceData,
  useMarketplaceData,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../utils/marketplaceStore';
import type { Product } from '../types';

const ADMIN_PASSWORD = 'GuraNawe2026';
const AUTH_STORAGE_KEY = 'guraNaweAdminAuthenticated';

const blankProduct: Product = {
  id: '',
  name: '',
  platform: 'YouTube',
  category: 'youtube',
  stats: '',
  priceRWF: 0,
  description: '',
  features: [''],
  thumbnail: '',
  isFeatured: false,
  isNew: true,
  rating: 4.8,
};

export default function Admin() {
  const { store, categories, products } = useMarketplaceData();
  const [draft, setDraft] = useState<Product>({ ...blankProduct });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('Manage your catalog in the browser.');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const totalValue = useMemo(() => products.reduce((sum, item) => sum + item.priceRWF, 0), [products]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored === 'true') {
        setIsUnlocked(true);
      }
    }
  }, []);

  const handleUnlock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password === ADMIN_PASSWORD) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      setIsUnlocked(true);
      setPasswordError('');
      setPassword('');
      return;
    }

    setPasswordError('Incorrect password. Please try again.');
  };

  const saveProducts = () => {
    saveMarketplaceData({ products });
    setMessage('Catalog updated successfully.');
  };

  const clearDraft = () => {
    setDraft({ ...blankProduct });
    setEditingId(null);
  };

  const saveDraft = () => {
    if (!draft.name.trim()) {
      setMessage('Please enter a title before saving the asset.');
      return;
    }

    const payload: Product = {
      ...draft,
      id: draft.id || `asset-${Date.now()}`,
      priceRWF: Number(draft.priceRWF) || 0,
      features: draft.features.filter(Boolean),
    };

    if (editingId) {
      updateProduct(editingId, payload);
      setMessage('Asset updated successfully.');
    } else {
      createProduct(payload);
      setMessage('New asset added and saved locally.');
    }

    clearDraft();
  };

  const startEditProduct = (item: Product) => {
    setEditingId(item.id);
    setDraft({ ...item });
    setMessage('Editing existing asset. Adjust fields then save.');
  };

  const updatePrice = (id: string, nextPrice: number) => {
    updateProduct(id, { priceRWF: nextPrice });
    setMessage('Price updated.');
  };

  const removeProduct = (id: string) => {
    deleteProduct(id);
    setMessage('Asset removed.');
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md rounded-[32px] bg-white border border-slate-200 shadow-2xl p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#E11D48] text-white shadow-lg shadow-[#E11D48]/30">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-3xl font-black text-slate-900">Admin Access</h1>
            <p className="mt-3 text-slate-600">Enter the password to unlock the secure admin dashboard.</p>
          </div>
          <form onSubmit={handleUnlock} className="space-y-5">
            <label className="block text-sm font-semibold text-slate-900">Access password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 placeholder:text-slate-400 focus:border-[#E11D48] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20"
            />
            {passwordError && <p className="text-sm text-red-400">{passwordError}</p>}
            <button
              type="submit"
              className="w-full rounded-3xl bg-gradient-to-r from-red-600 to-orange-600 px-6 py-4 text-sm font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-red-600/30 transition hover:brightness-110"
            >
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-[40px] border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-6 md:p-10 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 text-emerald-700 px-3 py-1 text-sm font-semibold mb-4">
                <ShieldCheck size={16} /> Secure admin workspace
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white">Admin Dashboard</h1>
              <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">Create, read, update, and delete marketplace assets. All changes sync immediately to the live Marketplace page.</p>
            </div>
            <button onClick={saveProducts} className="inline-flex items-center gap-2 rounded-2xl bg-red-600 px-5 py-3 text-white font-semibold shadow-lg shadow-red-600/20">
              <Save size={18} /> Save Changes
            </button>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[32px] border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">Add New Asset</h2>
                <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-3 py-1 text-sm font-semibold text-slate-700 dark:text-slate-300">{products.length} assets</span>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Title" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <input value={draft.platform} onChange={(e) => setDraft({ ...draft, platform: e.target.value })} placeholder="Platform" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
                <input type="number" value={draft.priceRWF} onChange={(e) => setDraft({ ...draft, priceRWF: Number(e.target.value) })} placeholder="Price (RWF)" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <input value={draft.stats} onChange={(e) => setDraft({ ...draft, stats: e.target.value })} placeholder="Stats" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 md:col-span-2" />
                <input value={draft.thumbnail} onChange={(e) => setDraft({ ...draft, thumbnail: e.target.value })} placeholder="Image URL" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 md:col-span-2" />
                <input value={draft.features[0] || ''} onChange={(e) => setDraft({ ...draft, features: [e.target.value] })} placeholder="WhatsApp Link or note" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 md:col-span-2" />
                <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Short description" rows={4} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 md:col-span-2" />
                <div className="flex flex-col gap-3 md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={draft.isFeatured}
                      onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
                    />
                    Featured
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={draft.isNew}
                      onChange={(e) => setDraft({ ...draft, isNew: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
                    />
                    New
                  </label>
                  <input
                    type="number"
                    value={draft.rating}
                    min={0}
                    max={5}
                    step={0.1}
                    onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
                    placeholder="Rating"
                    className="w-full sm:w-40 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row items-stretch sm:items-center">
                <button onClick={saveDraft} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 px-5 py-3 text-white font-semibold shadow-lg shadow-red-600/20 w-full sm:w-auto">
                  <PlusCircle size={18} /> {editingId ? 'Update Asset' : 'Add Asset'}
                </button>
                {editingId && (
                  <button onClick={clearDraft} className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-900 px-5 py-3 font-semibold shadow-sm w-full sm:w-auto">
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-[32px] border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white">
              <h2 className="text-xl font-black">Catalog Summary</h2>
              <p className="mt-2 text-slate-300">Dynamic control center for your storefront.</p>
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Total listed value</p>
                  <p className="mt-1 text-3xl font-black">{totalValue.toLocaleString()} RWF</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Status</p>
                  <p className="mt-1 text-lg font-semibold">{message}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Live Inventory</h2>
              <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                <RefreshCw size={16} /> Updates saved locally
              </div>
            </div>
            <div className="mt-6 space-y-4">
              {products.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-2">
                      <p className="font-black text-slate-900 dark:text-white">{item.name}</p>
                      <p className="text-sm text-slate-500">{item.platform} • {item.category}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">{item.isFeatured ? 'Featured' : 'Standard'}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">{item.isNew ? 'New' : 'Existing'}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <input type="number" value={item.priceRWF} onChange={(e) => updatePrice(item.id, Number(e.target.value))} className="w-full sm:w-32 rounded-2xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
                      <div className="flex gap-2">
                        <button onClick={() => startEditProduct(item)} className="rounded-2xl bg-slate-900 text-white px-4 py-2 text-sm font-semibold hover:bg-slate-800 transition">
                          Edit
                        </button>
                        <button onClick={() => removeProduct(item.id)} className="rounded-2xl border border-red-200 bg-red-50 text-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-100 transition">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

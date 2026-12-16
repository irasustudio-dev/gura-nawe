import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { LogOut, PlusCircle, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import {
  useMarketplaceData,
  isMarketplaceSnapshot,
  replaceMarketplaceData,
} from '../utils/marketplaceStore';
import type { Product } from '../types';
import { notifyError, notifySuccess } from '../utils/notifications';
import { getSafeImageUrl } from '../utils/utils';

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

function apiError(payload: unknown, fallback: string) {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'error' in payload &&
    typeof payload.error === 'string'
  ) {
    return payload.error;
  }
  return fallback;
}

async function readApiResponse(response: Response): Promise<unknown> {
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Admin API is unavailable. Check the Vercel server configuration.');
  }
  return response.json();
}

function getUploadedImageUrl(payload: unknown): string | null {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'url' in payload &&
    typeof payload.url === 'string'
  ) {
    return payload.url;
  }
  return null;
}

function readFileAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Could not read the selected image.'));
        return;
      }

      const separator = reader.result.indexOf(',');
      if (separator < 0) {
        reject(new Error('The selected image has an invalid data format.'));
        return;
      }
      resolve(reader.result.slice(separator + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
}

export default function Admin() {
  const { categories, products } = useMarketplaceData();
  const [draft, setDraft] = useState<Product>({ ...blankProduct });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('Manage your live product listings.');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const totalValue = useMemo(() => products.reduce((sum, item) => sum + item.priceRWF, 0), [products]);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch('/api/admin/products', {
          cache: 'no-store',
          credentials: 'same-origin',
        });
        if (response.status === 401) return;

        const result = await readApiResponse(response);
        if (!response.ok) {
          throw new Error(apiError(result, 'Could not verify the Admin session.'));
        }
        if (!isMarketplaceSnapshot(result)) {
          throw new Error('The Admin API returned invalid catalog data.');
        }

        if (active) {
          replaceMarketplaceData(result);
          setIsUnlocked(true);
          setPasswordError('');
        }
      } catch (error) {
        console.error('Unable to verify Admin session:', error);
        if (active) {
          setPasswordError(error instanceof Error ? error.message : 'Could not verify the Admin session.');
        }
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const handleUnlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError('');
    setIsAuthenticating(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const result = await readApiResponse(response);
      if (!response.ok) {
        throw new Error(apiError(result, 'Admin login failed.'));
      }

      const catalogResponse = await fetch('/api/admin/products', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      const catalog = await readApiResponse(catalogResponse);
      if (!catalogResponse.ok || !isMarketplaceSnapshot(catalog)) {
        throw new Error(apiError(catalog, 'Could not load the product catalog.'));
      }

      replaceMarketplaceData(catalog);
      setIsUnlocked(true);
      setPassword('');
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Admin login failed.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!response.ok) {
        throw new Error('Could not end the Admin session.');
      }
      setIsUnlocked(false);
      setPassword('');
      setPasswordError('');
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Could not end the Admin session.';
      notifyError(text);
    }
  };

  const persistProducts = async (nextProducts: Product[], successMessage: string) => {
    setIsSaving(true);
    setMessage('Saving catalog...');

    try {
      const response = await fetch('/api/admin/products', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: nextProducts }),
      });
      const result = await readApiResponse(response);

      if (response.status === 401) {
        setIsUnlocked(false);
        throw new Error('Your Admin session expired. Please sign in again.');
      }
      if (!response.ok || !isMarketplaceSnapshot(result)) {
        throw new Error(apiError(result, 'Could not save the product catalog.'));
      }

      replaceMarketplaceData(result);
      setMessage(successMessage);
      notifySuccess(successMessage);
      return true;
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Could not save the product catalog.';
      setMessage(text);
      notifyError(text);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const clearDraft = () => {
    setDraft({ ...blankProduct });
    setEditingId(null);
  };

  const saveDraft = async () => {
    if (!draft.name.trim()) {
      setMessage('Please enter a title before saving the asset.');
      return;
    }
    if (!Number.isFinite(Number(draft.priceRWF)) || Number(draft.priceRWF) <= 0) {
      setMessage('Enter a price greater than zero.');
      notifyError('Enter a price greater than zero.');
      return;
    }

    const payload: Product = {
      ...draft,
      id: draft.id || `asset-${Date.now()}`,
      priceRWF: Number(draft.priceRWF),
      features: draft.features.filter(Boolean),
    };

    const nextProducts = editingId
      ? products.map((item) => item.id === editingId ? payload : item)
      : [payload, ...products];
    const successMessage = editingId ? 'Listing updated successfully.' : 'Listing added successfully.';
    if (await persistProducts(nextProducts, successMessage)) clearDraft();
  };

  const startEditProduct = (item: Product) => {
    setEditingId(item.id);
    setDraft({ ...item });
    setMessage('Editing existing asset. Adjust fields then save.');
  };

  const updatePrice = (id: string, nextPrice: number) => {
    if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
      notifyError('Enter a price greater than zero.');
      return;
    }

    const nextProducts = products.map((item) =>
      item.id === id ? { ...item, priceRWF: nextPrice } : item
    );
    void persistProducts(nextProducts, 'Price updated.');
  };

  const removeProduct = (id: string) => {
    void persistProducts(
      products.filter((item) => item.id !== id),
      'Listing removed.'
    );
  };

  const uploadImage = async (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notifyError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notifyError('Images must be 2 MB or smaller.');
      return;
    }

    setIsUploadingImage(true);
    try {
      const data = await readFileAsBase64(file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: file.type, data }),
      });
      const result: unknown = await readApiResponse(response);
      if (response.status === 401) setIsUnlocked(false);
      const imageUrl = getUploadedImageUrl(result);
      if (!response.ok || !imageUrl) {
        throw new Error(apiError(result, 'Image upload failed.'));
      }

      setDraft((current) => ({ ...current, thumbnail: imageUrl }));
      setMessage('Image uploaded. Save the listing to publish it.');
      notifySuccess('Image uploaded successfully.');
    } catch (error) {
      const text = error instanceof Error ? error.message : 'Image upload failed.';
      setMessage(text);
      notifyError(text);
    } finally {
      setIsUploadingImage(false);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] dark:bg-[#0B0F19] px-4 py-12">
        <div className="w-full max-w-md rounded-[32px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-lg shadow-red-600/30">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">Admin Access</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">Enter the password to unlock the secure admin dashboard.</p>
          </div>
          <form onSubmit={handleUnlock} className="space-y-5">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">Access password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              className="w-full rounded-3xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-5 py-4 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
            />
            {passwordError && <p className="text-sm text-red-600 dark:text-red-400">{passwordError}</p>}
            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full rounded-3xl bg-gradient-to-r from-red-600 to-orange-600 px-6 py-4 text-sm font-black uppercase tracking-[0.2em] text-white shadow-lg shadow-red-600/30 transition hover:brightness-110"
            >
              {isAuthenticating ? 'Checking...' : 'Unlock Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24 bg-[#F9FAFB] dark:bg-[#0B0F19]">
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
            <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 px-5 py-3 text-slate-800 dark:text-white font-semibold">
              <LogOut size={18} /> Sign Out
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
                <input type="number" min={1} value={draft.priceRWF || ''} onChange={(e) => setDraft({ ...draft, priceRWF: Number(e.target.value) })} placeholder="Price (RWF)" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900" />
                <input value={draft.stats} onChange={(e) => setDraft({ ...draft, stats: e.target.value })} placeholder="Stats" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 md:col-span-2" />
                <input value={draft.thumbnail} onChange={(e) => setDraft({ ...draft, thumbnail: e.target.value })} placeholder="Image URL" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900 md:col-span-2" />
                <label className="grid gap-2 text-sm text-slate-600 dark:text-slate-300 md:col-span-2">
                  <span>Upload image (JPEG, PNG, or WebP; max 2 MB)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isUploadingImage}
                    onChange={(event) => {
                      void uploadImage(event.currentTarget.files?.[0]);
                      event.currentTarget.value = '';
                    }}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
                {draft.thumbnail && (
                  <img
                    src={getSafeImageUrl(draft.thumbnail, draft.name || 'Marketplace', '#ef4444')}
                    alt="Selected listing preview"
                    className="h-36 w-48 rounded-2xl border border-slate-200 object-cover dark:border-slate-700"
                  />
                )}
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
                <button onClick={() => void saveDraft()} disabled={isSaving || isUploadingImage} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 px-5 py-3 text-white font-semibold shadow-lg shadow-red-600/20 w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60">
                  <PlusCircle size={18} /> {isSaving ? 'Saving...' : editingId ? 'Update Listing' : 'Add Listing'}
                </button>
                {editingId && (
                  <button onClick={clearDraft} className="inline-flex items-center justify-center rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-5 py-3 font-semibold shadow-sm w-full sm:w-auto">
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
              <div className="inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <RefreshCw size={16} /> Changes save online
              </div>
            </div>
            <div className="mt-6 space-y-4">
              {products.map((item) => (
                <div key={item.id} className="rounded-[24px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-2">
                      <p className="font-black text-slate-900 dark:text-white">{item.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{item.platform} • {item.category}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">{item.isFeatured ? 'Featured' : 'Standard'}</span>
                        <span className="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">{item.isNew ? 'New' : 'Existing'}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <input
                        type="number"
                        min={1}
                        defaultValue={item.priceRWF}
                        aria-label={`Price in RWF for ${item.name}`}
                        onBlur={(event) => {
                          if (!event.currentTarget.value) {
                            notifyError('Enter a price greater than zero.');
                            return;
                          }
                          const nextPrice = Number(event.currentTarget.value);
                          if (nextPrice !== item.priceRWF) updatePrice(item.id, nextPrice);
                        }}
                        className="w-full sm:w-32 rounded-2xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => startEditProduct(item)} className="rounded-2xl bg-slate-900 text-white px-4 py-2 text-sm font-semibold hover:bg-slate-800 transition">
                          Edit
                        </button>
                        <button onClick={() => removeProduct(item.id)} disabled={isSaving} aria-label={`Remove ${item.name}`} className="rounded-2xl border border-red-200 bg-red-50 text-red-600 px-4 py-2 text-sm font-semibold hover:bg-red-100 transition disabled:opacity-50">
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

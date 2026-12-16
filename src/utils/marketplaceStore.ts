import { useSyncExternalStore } from 'react';
import marketplaceData from '../data/marketplace.json';
import type { Category, Product, Service } from '../types';

interface MarketplaceSnapshot {
  store: typeof marketplaceData.store;
  categories: Category[];
  products: Product[];
  services: Service[];
}

const STORAGE_KEY = 'gura-nawe-marketplace-state-v1';
const subscribers = new Set<() => void>();

// For debugging: map listeners to the stack where they subscribed (dev only)
const subscriberStacks: Map<() => void, string | null> = new Map();

function notifySubscribers() {
  if (import.meta.env.MODE === 'development') {
    try {
      console.groupCollapsed('[marketplaceStore] notifySubscribers — count:', subscribers.size);
      subscribers.forEach((listener) => {
        const stack = subscriberStacks.get(listener);
        console.log('[marketplaceStore] listener stack:', stack);
        try {
          listener();
        } catch (err) {
          console.error('[marketplaceStore] listener threw:', err);
        }
      });
      console.groupEnd();
    } catch (e) {
      subscribers.forEach((listener) => listener());
    }
    return;
  }

  subscribers.forEach((listener) => listener());
}

// Cache last raw string and parsed snapshot to preserve object identity
let _lastRaw: string | null = null;
let _lastParsed: Partial<MarketplaceSnapshot> | null = null;
let _lastSnapshot: MarketplaceSnapshot | null = null;
let _remoteSnapshot: MarketplaceSnapshot | null = null;

const initialSnapshot: MarketplaceSnapshot = {
  store: marketplaceData.store,
  categories: marketplaceData.categories,
  products: marketplaceData.products,
  services: marketplaceData.services,
};

function readFromStorage(): Partial<MarketplaceSnapshot> | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      _lastRaw = null;
      _lastParsed = null;
      return null;
    }

    if (raw === _lastRaw && _lastParsed) {
      return _lastParsed;
    }

    const parsed = JSON.parse(raw);
    _lastRaw = raw;
    _lastParsed = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export function getMarketplaceData(): MarketplaceSnapshot {
  if (_remoteSnapshot) {
    return _remoteSnapshot;
  }

  if (import.meta.env.PROD) {
    return initialSnapshot;
  }

  const stored = readFromStorage();

  if (
    _lastSnapshot &&
    ((_lastRaw === null && stored === null) || stored === _lastParsed)
  ) {
    return _lastSnapshot;
  }

  const nextSnapshot: MarketplaceSnapshot = {
    store: stored?.store ?? marketplaceData.store,
    categories: stored?.categories ?? marketplaceData.categories,
    products: stored?.products ?? marketplaceData.products,
    services: stored?.services ?? marketplaceData.services,
  };

  _lastSnapshot = nextSnapshot;
  return nextSnapshot;
}

export function isMarketplaceSnapshot(value: unknown): value is MarketplaceSnapshot {
  if (typeof value !== 'object' || value === null) return false;

  const snapshot = value as Record<string, unknown>;
  return (
    typeof snapshot.store === 'object' &&
    snapshot.store !== null &&
    Array.isArray(snapshot.categories) &&
    Array.isArray(snapshot.products) &&
    Array.isArray(snapshot.services)
  );
}

export async function refreshMarketplaceData() {
  const response = await fetch('/api/listings', { cache: 'no-store' });
  const result: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof result === 'object' &&
      result !== null &&
      'error' in result &&
      typeof result.error === 'string'
        ? result.error
        : 'Unable to load current listings.';
    throw new Error(message);
  }

  if (!isMarketplaceSnapshot(result)) {
    throw new Error('The listings response has an invalid format.');
  }

  _remoteSnapshot = result;
  _lastRaw = null;
  _lastParsed = null;
  _lastSnapshot = result;
  notifySubscribers();
}

export function replaceMarketplaceData(snapshot: MarketplaceSnapshot) {
  _remoteSnapshot = snapshot;
  _lastRaw = null;
  _lastParsed = null;
  _lastSnapshot = snapshot;
  notifySubscribers();
}

export function saveMarketplaceData(nextState: Partial<MarketplaceSnapshot>) {
  if (typeof window === 'undefined') {
    return;
  }

  const current = getMarketplaceData();
  const freshState = {
    ...current,
    ...nextState,
  };

  try {
    const newRaw = JSON.stringify(freshState);
    const existingRaw = window.localStorage.getItem(STORAGE_KEY);
    // Avoid writing and notifying when nothing changed to prevent feedback loops
    if (existingRaw === newRaw) return;

    window.localStorage.setItem(STORAGE_KEY, newRaw);
    // update cache to the new raw/parsed snapshot to keep identity stable
    _lastRaw = newRaw;
    _lastParsed = freshState;
    _lastSnapshot = freshState as MarketplaceSnapshot;
    notifySubscribers();
  } catch (e) {
    // ignore storage errors
  }
}

export function getProducts() {
  return getMarketplaceData().products;
}

export function subscribeMarketplaceStore(listener: () => void) {
  subscribers.add(listener);
  if (import.meta.env.MODE === 'development') {
    // capture stack at time of subscription to help identify the component
    const stack = new Error().stack || null;
    subscriberStacks.set(listener, stack);
  }
  return () => {
    subscribers.delete(listener);
    if (import.meta.env.MODE === 'development') subscriberStacks.delete(listener);
  };
}

export function useMarketplaceData() {
  return useSyncExternalStore(
    subscribeMarketplaceStore,
    getMarketplaceData,
    getMarketplaceData
  );
}

export function createProduct(product: Product) {
  const current = getMarketplaceData();
  const updated = [product, ...current.products];
  saveMarketplaceData({ products: updated });
  return updated;
}

export function updateProduct(id: string, nextProduct: Partial<Product>) {
  const current = getMarketplaceData();
  const updated = current.products.map((item) =>
    item.id === id
      ? {
          ...item,
          ...nextProduct,
          priceRWF: nextProduct.priceRWF !== undefined ? Number(nextProduct.priceRWF) : item.priceRWF,
        }
      : item
  );
  saveMarketplaceData({ products: updated });
  return updated;
}

export function deleteProduct(id: string) {
  const current = getMarketplaceData();
  const updated = current.products.filter((item) => item.id !== id);
  saveMarketplaceData({ products: updated });
  return updated;
}

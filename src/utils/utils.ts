import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US').format(price);
}

export function buildPlaceholderImageUrl(label: string, accent = '#ef4444') {
  const safeLabel = (label || 'Marketplace').trim().replace(/\s+/g, ' ');
  const shortLabel = safeLabel.length > 28 ? `${safeLabel.slice(0, 25)}…` : safeLabel;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
      <rect width="1200" height="800" fill="${accent}" />
      <rect x="48" y="48" width="1104" height="704" rx="36" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.22)" stroke-width="4" />
      <circle cx="938" cy="246" r="180" fill="rgba(255,255,255,0.10)" />
      <path d="M304 560c35-88 121-146 220-146 112 0 201 64 235 146" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="16" stroke-linecap="round" />
      <circle cx="524" cy="338" r="112" fill="rgba(255,255,255,0.18)" />
      <text x="600" y="630" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="64" font-weight="700">${shortLabel}</text>
      <text x="600" y="690" text-anchor="middle" fill="rgba(255,255,255,0.75)" font-family="Arial, sans-serif" font-size="30">Premium Marketplace</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getSafeImageUrl(imageSrc?: string | null, label = 'Marketplace', accent = '#ef4444') {
  if (typeof imageSrc !== 'string') {
    return buildPlaceholderImageUrl(label, accent);
  }

  const trimmed = imageSrc.trim();
  const looksLikeExternalUrl = /^https?:\/\//i.test(trimmed);
  const looksLikeDataUrl = /^data:image\//i.test(trimmed);
  const looksLikeLocalPath = trimmed.startsWith('/') && !trimmed.startsWith('//');

  if (!trimmed || (!looksLikeExternalUrl && !looksLikeDataUrl && !looksLikeLocalPath)) {
    return buildPlaceholderImageUrl(label, accent);
  }

  if (looksLikeExternalUrl) {
    try {
      const imageUrl = new URL(trimmed);
      if (
        imageUrl.hostname.endsWith('.blob.vercel-storage.com') &&
        imageUrl.pathname.startsWith('/marketplace/images/')
      ) {
        const pathname = imageUrl.pathname.slice(1);
        return `/api/image?key=${encodeURIComponent(pathname)}`;
      }
    } catch {
      return buildPlaceholderImageUrl(label, accent);
    }
  }

  return trimmed;
}

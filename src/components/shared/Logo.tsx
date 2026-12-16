import { useState } from 'react';

type LogoProps = {
  className?: string;
  alt?: string;
};

export default function Logo({ className = 'w-8 h-8', alt = 'GURA NAWE logo' }: LogoProps) {
  const [hasError, setHasError] = useState(false);

  const fallbackLogo = (
    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" className={className} role="img" aria-label={alt}>
      <defs>
        <linearGradient id="guraLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#guraLogoGradient)" />
      <path d="M22 18h16a10 10 0 0110 10v6a10 10 0 01-10 10H30v6h-8V18zm8 8v12h8a6 6 0 000-12H30z" fill="#ffffff" />
      <circle cx="38" cy="32" r="3" fill="#ffffff" />
    </svg>
  );

  if (hasError) {
    return fallbackLogo;
  }

  return (
    <img
      src="/logo.png.jpeg"
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}



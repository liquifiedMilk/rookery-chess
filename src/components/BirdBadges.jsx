import React from 'react';

export function RookeryCrest({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="12" fill="#1D1813" />
      <rect x="3.5" y="3.5" width="57" height="57" rx="9" stroke="#C47619" strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M21 50H43L41 44H23L21 50Z" fill="#F3ECE0" />
      <path d="M24 44L26 27H38L40 44H24Z" fill="#EFE8D8" />
      <path d="M22 27V21H26V24H30V21H34V24H38V21H42V27H22Z" fill="#F3ECE0" />
      <path d="M34 20.5C35.8 14.2 40.5 11.2 46.8 12.2C44.8 14.6 44.3 16.6 46.8 17.5C43.2 19.6 39.8 20.2 37.6 22L34 20.5Z" fill="#E59B38" />
      <circle cx="41.6" cy="14.6" r="1.1" fill="#1D1813" />
    </svg>
  );
}

export function OpeningBirdBadge({ openingId, size = 32 }) {
  if (openingId === 'bird') {
    // Heron crest (1. f4)
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="var(--accent-amber-soft)" stroke="var(--accent-amber)" strokeWidth="1.4" />
        <path d="M12 29C15 24 19 21 21 15C22.2 11.6 25 10 28 10.5C29.5 10.8 32 11.8 33 12.4L27.5 13.5C26.5 16 25 19.5 23 23C20.5 26.8 16.5 29 12 29Z" fill="var(--accent-amber-ink)" />
        <path d="M23.5 11.2C20.5 9.2 17.2 9.2 14.5 10.4C17.5 11 20.2 12 22.5 13.2" stroke="var(--accent-amber-ink)" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="25.5" cy="12" r="1" fill="var(--bg-elevated)" />
      </svg>
    );
  }
  if (openingId === 'nimzo-larsen') {
    // Kingfisher crest (1. b3)
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="var(--accent-teal-soft)" stroke="var(--accent-teal)" strokeWidth="1.4" />
        <path d="M10 27C14 26 18 22 20 16.5C21.2 13.3 23.5 12 26 12.5L32.5 13.2L26.8 15.2C26.5 19.8 23.8 24.5 17.5 27.5C14.8 28.8 12 28.6 10 27Z" fill="var(--accent-teal)" />
        <path d="M15 21C17.5 19.2 21 18.5 23.5 20.5" stroke="var(--accent-amber)" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24.5" cy="14" r="1" fill="var(--bg-elevated)" />
      </svg>
    );
  }
  if (openingId === 'alekhine') {
    // Peregrine swoop crest (1. e4 Nf6)
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="var(--accent-terra-soft)" stroke="var(--accent-terra)" strokeWidth="1.4" />
        <path d="M9 13C15.5 13.5 20.5 16 23.5 20C25.5 17.5 28.5 16.5 31 18C29 19.8 28.5 21.5 27 23C24 26 18.5 28 12.5 28.5C15.5 25 16.5 22 15.8 19.5C13.5 16.8 11 14.8 9 13Z" fill="var(--accent-terra)" />
        <circle cx="26.5" cy="19.3" r="1" fill="var(--bg-elevated)" />
      </svg>
    );
  }
  // Owen's Defense — Barn Owl crest (1. e4 b6)
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="var(--accent-slate-soft)" stroke="var(--accent-slate)" strokeWidth="1.4" />
      <path d="M14 14C14 10.8 17 9 20 9C23 9 26 10.8 26 14V25.5C26 28.2 23.3 30 20 30C16.7 30 14 28.2 14 25.5V14Z" fill="var(--accent-slate)" />
      <circle cx="17.3" cy="15.2" r="2.2" fill="var(--bg-elevated)" />
      <circle cx="22.7" cy="15.2" r="2.2" fill="var(--bg-elevated)" />
      <circle cx="17.3" cy="15.2" r="1" fill="var(--text-primary)" />
      <circle cx="22.7" cy="15.2" r="1" fill="var(--text-primary)" />
      <path d="M19 17.5L20 19.5L21 17.5H19Z" fill="var(--accent-amber)" />
    </svg>
  );
}

export function FeatherLifeIcon({ intact = true, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"
        fill={intact ? 'var(--accent-amber)' : 'transparent'}
        stroke={intact ? 'var(--accent-amber-ink)' : 'var(--text-muted)'}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={intact ? 1 : 0.38}
      />
      <line
        x1="16"
        y1="8"
        x2="2"
        y2="22"
        stroke={intact ? 'var(--accent-amber-ink)' : 'var(--text-muted)'}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity={intact ? 1 : 0.38}
      />
    </svg>
  );
}

import React from 'react';

export function AccessCraftLogo({ className = 'brand-logo-svg' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 56 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ac-brand-main" x1="8" y1="46" x2="46" y2="6" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6C47FF" />
          <stop offset="48%" stopColor="#E1529D" />
          <stop offset="100%" stopColor="#FF9A73" />
        </linearGradient>
        <linearGradient id="ac-brand-left" x1="6" y1="48" x2="28" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB07B" />
          <stop offset="55%" stopColor="#B967FF" />
          <stop offset="100%" stopColor="#6E48FF" />
        </linearGradient>
        <linearGradient id="ac-brand-spark" x1="20" y1="30" x2="34" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      {/* Main stylized A ribbon */}
      <path
        d="M26.5 5.5C27.4 3.7 29.9 3.7 30.8 5.5L48.5 43.2C49.3 44.8 48.1 46.8 46.3 46.8H37.8C36.7 46.8 35.8 46.1 35.4 45.2L28.6 29.8L21.9 45.2C21.5 46.1 20.5 46.8 19.5 46.8H11C9.2 46.8 8 44.8 8.8 43.2L26.5 5.5Z"
        fill="url(#ac-brand-main)"
      />
      {/* Left faceted wing */}
      <path
        d="M26.5 5.5C27.1 4.3 28.5 3.9 29.6 4.4L19.9 45.7C19.6 46.4 18.9 46.8 18.2 46.8H11C9.2 46.8 8 44.8 8.8 43.2L26.5 5.5Z"
        fill="url(#ac-brand-left)"
        opacity="0.92"
      />
      {/* Inner four-point mint sparkle */}
      <path
        d="M28.6 34.5L30.5 39.6L35.2 41.3L30.5 43L28.6 47.8L26.7 43L22 41.3L26.7 39.6L28.6 34.5Z"
        fill="url(#ac-brand-spark)"
      />
      {/* Top-right coral star accents */}
      <path
        d="M46.5 6L47.9 9.5L51.4 10.9L47.9 12.3L46.5 15.8L45.1 12.3L41.6 10.9L45.1 9.5L46.5 6Z"
        fill="#F47296"
      />
      <circle cx="52" cy="19" r="1.8" fill="#FB923C" />
      <circle cx="11" cy="14" r="1.7" fill="#A78BFA" />
    </svg>
  );
}

export function QuickGuideIllustration({ className = 'quick-guide-art' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 180 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="qg-screen" x1="36" y1="18" x2="122" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1B234A" />
          <stop offset="100%" stopColor="#101530" />
        </linearGradient>
        <linearGradient id="qg-base" x1="22" y1="82" x2="136" y2="98" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C7D2FE" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>
      </defs>
      {/* Soft shadow */}
      <ellipse cx="92" cy="101" rx="76" ry="7" fill="currentColor" opacity="0.08" />
      {/* Stacked books on right */}
      <rect x="118" y="64" width="46" height="12" rx="4" fill="#34D399" />
      <rect x="121" y="67" width="40" height="6" rx="2" fill="#ECFDF5" opacity="0.75" />
      <rect x="115" y="76" width="50" height="13" rx="4" fill="#F43F5E" />
      <rect x="119" y="79" width="42" height="7" rx="2" fill="#FFE4E6" opacity="0.8" />
      <rect x="113" y="89" width="53" height="11" rx="4" fill="#6366F1" />
      {/* Warm cup on left */}
      <path d="M12 68H30L27.5 94C27.3 96.2 25.5 98 23.3 98H18.7C16.5 98 14.7 96.2 14.5 94L12 68Z" fill="#FB923C" />
      <rect x="10" y="64" width="22" height="5" rx="2.5" fill="#FDBA74" />
      {/* Laptop lid */}
      <rect x="33" y="16" width="88" height="62" rx="8" fill="#6366F1" />
      <rect x="38" y="21" width="78" height="52" rx="5" fill="url(#qg-screen)" />
      {/* Code brackets </> on screen */}
      <path
        d="M65 39L55 47L65 55"
        stroke="#FF7597"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M89 39L99 47L89 55"
        stroke="#A78BFA"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M80 35L74 59" stroke="#FCD34D" strokeWidth="3.5" strokeLinecap="round" />
      {/* Laptop keyboard deck */}
      <path d="M24 80H130L138 93C139 94.7 137.8 97 135.8 97H18.2C16.2 97 15 94.7 16 93L24 80Z" fill="url(#qg-base)" />
      <rect x="66" y="85" width="24" height="3.5" rx="1.75" fill="#6366F1" opacity="0.45" />
      {/* Floating green accessibility check badge */}
      <circle cx="118" cy="21" r="13" fill="#34D399" />
      <path
        d="M112.5 21.2L116.3 25L124 17.3"
        stroke="#06281E"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LaptopPrivacyIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="3" y="4" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M2 19H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function DocumentSampleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M14 3H7C5.9 3 5 3.9 5 5V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V8L14 3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M14 3V8H19" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 13H15M9 17H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2.5V5M12 19V21.5M4.9 4.9L6.7 6.7M17.3 17.3L19.1 19.1M2.5 12H5M19 12H21.5M4.9 19.1L6.7 17.3M17.3 6.7L19.1 4.9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M20.5 14.5C19.3 15.1 17.9 15.4 16.5 15.4C11.8 15.4 8 11.6 8 6.9C8 5.6 8.3 4.3 8.9 3.2C5.4 4.4 3 7.7 3 11.6C3 16.6 7.1 20.6 12.1 20.6C16 20.6 19.3 18.1 20.5 14.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SettingsGearIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M19.4 15A1.65 1.65 0 0 0 19.73 16.82L19.79 16.88A2 2 0 1 1 16.96 19.71L16.9 19.65A1.65 1.65 0 0 0 15.08 19.32A1.65 1.65 0 0 0 14 20.83V21A2 2 0 1 1 10 21V20.91A1.65 1.65 0 0 0 8.92 19.4A1.65 1.65 0 0 0 7.1 19.73L7.04 19.79A2 2 0 1 1 4.21 16.96L4.27 16.9A1.65 1.65 0 0 0 4.6 15.08A1.65 1.65 0 0 0 3.09 14H3A2 2 0 1 1 3 10H3.09A1.65 1.65 0 0 0 4.6 8.92A1.65 1.65 0 0 0 4.27 7.1L4.21 7.04A2 2 0 1 1 7.04 4.21L7.1 4.27A1.65 1.65 0 0 0 8.92 4.6H9A1.65 1.65 0 0 0 10 3.09V3A2 2 0 1 1 14 3V3.09A1.65 1.65 0 0 0 15 4.6A1.65 1.65 0 0 0 16.82 4.27L16.88 4.21A2 2 0 1 1 19.71 7.04L19.65 7.1A1.65 1.65 0 0 0 19.32 8.92V9A1.65 1.65 0 0 0 20.83 10H21A2 2 0 1 1 21 14H20.91A1.65 1.65 0 0 0 19.4 15Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CodeTagsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M8 8L3 12L8 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 8L21 12L16 16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 6L10.5 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function UploadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 15V4M12 4L7.5 8.5M12 4L16.5 8.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16.5V18.5C4 19.6 4.9 20.5 6 20.5H18C19.1 20.5 20 19.6 20 18.5V16.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 7H20M9 7V4.5C9 3.95 9.45 3.5 10 3.5H14C14.55 3.5 15 3.95 15 4.5V7M6.5 7L7.3 19.1C7.35 19.9 8 20.5 8.8 20.5H15.2C16 20.5 16.65 19.9 16.7 19.1L17.5 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M7 5.5L18.5 12L7 18.5V5.5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function ClipboardCheckIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="22" height="26" rx="5" fill="#C7D2FE" stroke="#4F46E5" strokeWidth="2" />
      <rect x="12" y="3" width="10" height="5" rx="2.5" fill="#818CF8" stroke="#4F46E5" strokeWidth="1.8" />
      <circle cx="25" cy="25" r="7" fill="#34D399" stroke="#065F46" strokeWidth="1.6" />
      <path d="M21.8 25.1L24 27.3L28.5 22.8" stroke="#064E3B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CriticalTriangleIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M10.29 3.86L1.82 18A2 2 0 0 0 3.54 21H20.46A2 2 0 0 0 22.18 18L13.71 3.86A2 2 0 0 0 10.29 3.86Z" fill="currentColor" />
      <path d="M12 9V13.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="1.2" fill="#FFFFFF" />
    </svg>
  );
}

export function MajorAlertIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M12 7.5V13" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="12" cy="16.8" r="1.25" fill="#FFFFFF" />
    </svg>
  );
}

export function MinorInfoIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <circle cx="12" cy="7.6" r="1.25" fill="#FFFFFF" />
      <path d="M12 11.2V16.8" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function ShieldCheckIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M12 2.5L4.5 5.8V11.4C4.5 16.4 7.7 20.9 12 22.3C16.3 20.9 19.5 16.4 19.5 11.4V5.8L12 2.5Z"
        fill="#FBBF24"
        stroke="#D97706"
        strokeWidth="1.5"
      />
      <path d="M8.8 12.2L11 14.4L15.4 9.8" stroke="#451A03" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M12 4V15M12 15L7.5 10.5M12 15L16.5 10.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 18.5H20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function CategoryIcon({ category, size = 16 }) {
  switch (category) {
    case 'images':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="2" />
          <circle cx="8.5" cy="9.5" r="1.7" fill="currentColor" />
          <path d="M4 17L9.5 12L13.5 15.5L16.5 13L20 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'buttons':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <rect x="3" y="6" width="18" height="12" rx="3.5" stroke="currentColor" strokeWidth="2" />
          <path d="M7 10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'forms':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <rect x="4" y="3.5" width="16" height="17" rx="2.5" stroke="currentColor" strokeWidth="2" />
          <path d="M8 8.5H16M8 12.5H16M8 16.5H12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'headings':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path d="M6 5V19M18 5V19M6 12H18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'landmarks':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="8.2" r="1.2" fill="currentColor" />
          <path d="M12 11.4V16.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

export function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M5 15H4C2.9 15 2 14.1 2 13V4C2 2.9 2.9 2 4 2H13C14.1 2 15 2.9 15 4V5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function CheckSmallIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M5 12.5L9.5 17L19 7.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GreenCheckBadgeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10" fill="#22C55E" />
      <path d="M7.8 12.3L10.7 15.2L16.4 9.3" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BookOpenIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M2 5.5C2 4.4 2.9 3.5 4 3.5H9.5C11 3.5 12 4.5 12 6V19.5C12 18.4 11 17.5 9.5 17.5H4C2.9 17.5 2 16.6 2 15.5V5.5Z"
        fill="#DDD6FE"
        stroke="#7C3AED"
        strokeWidth="1.8"
      />
      <path
        d="M22 5.5C22 4.4 21.1 3.5 20 3.5H14.5C13 3.5 12 4.5 12 6V19.5C12 18.4 13 17.5 14.5 17.5H20C21.1 17.5 22 16.6 22 15.5V5.5Z"
        fill="#C4B5FD"
        stroke="#7C3AED"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function ExternalLinkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M14 4H20V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 14L20 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 14V19C20 20.1 19.1 21 18 21H5C3.9 21 3 20.1 3 19V6C3 4.9 3.9 4 5 4H10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

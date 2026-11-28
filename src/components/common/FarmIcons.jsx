import React from 'react';

/**
 * Enterprise-grade livestock, dairy, and farm management icons for Murugan FarmMate.
 * Replaces cartoon/emoji doodles with dignified, crisp, professional SVG emblems.
 */

export function CowIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Upward curved cattle horns */}
      <path d="M4 6.5C3.5 3.5 6 2 8 3l2 3" />
      <path d="M20 6.5C20.5 3.5 18 2 16 3l-2 3" />
      {/* Head Crest */}
      <path d="M8.5 4.5h7" />
      {/* Ears */}
      <path d="M3.5 9c-1 0-1.5 1-1 2 .8 1.5 2.5 1.5 4 1" />
      <path d="M20.5 9c1 0 1.5 1 1 2-.8 1.5-2.5 1.5-4 1" />
      {/* Sculpted Head */}
      <path d="M6.5 8l1.5 6.5c.3 1.2 1.3 2 2.5 2h3c1.2 0 2.2-.8 2.5-2L17.5 8" />
      {/* Broad Cattle Muzzle */}
      <path d="M8 15.5v1.5c0 1.7 1.3 3 3 3h2c1.7 0 3-1.3 3-3v-1.5" />
      {/* Subtle Nostril accents */}
      <path d="M10.5 18h.01M13.5 18h.01" strokeWidth="2.5" />
    </svg>
  );
}

export function GoatIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Sweeping backwards-curved horns */}
      <path d="M8 6C7 2.5 9.5 1.5 12 3.5" />
      <path d="M16 6c1-3.5-1.5-4.5-4-2.5" />
      {/* Crown */}
      <path d="M9 5.5h6" />
      {/* Slender goat ears */}
      <path d="M4.5 8c-1.2.3-1.8 1.2-1.3 2.2.6 1.1 2.2.8 3.5 0" />
      <path d="M19.5 8c1.2.3 1.8 1.2 1.3 2.2-.6 1.1-2.2.8-3.5 0" />
      {/* Angular sculpted head */}
      <path d="M7 6.5l2 8c.4 1.5 1.5 2.5 3 2.5s2.6-1 3-2.5l2-8" />
      {/* Dignified chin line */}
      <path d="M11 19.5h2" />
      <path d="M10.5 16h3" />
    </svg>
  );
}

export function MilkCanIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Lid & Handle */}
      <path d="M9 2.5h6v2H9z" />
      {/* Neck */}
      <path d="M8 4.5h8v2.5H8z" />
      {/* Churn Body */}
      <path d="M6 9l1 10.5a2 2 0 0 0 2 1.5h6a2 2 0 0 0 2-1.5L18 9H6z" />
      {/* Steel Handles */}
      <path d="M5 10.5a2 2 0 0 0-2 2v1.5a2 2 0 0 0 2 2" />
      <path d="M19 10.5a2 2 0 0 1 2 2v1.5a2 2 0 0 1-2 2" />
      {/* Embossed Milk level indicator */}
      <path d="M8.5 14h7" />
    </svg>
  );
}

export function BreedingIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Calendar */}
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <path d="M16 2v4M8 2v4M3 10h18" />
      {/* Insemination to Calving Cycle Check */}
      <path d="M9 15.5l2 2 4.5-4.5" />
    </svg>
  );
}

export function HealthIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Protection Shield */}
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      {/* Medical Cross */}
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

export function SalesIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <circle cx="7" cy="7" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function FeedIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Central agricultural sheaf stem */}
      <path d="M2 22l8-8" />
      <path d="M10 14l11-11" />
      {/* Grain kernels */}
      <path d="M15 3c2.2 0 4 1.8 4 4 0 2.2-4 4-4 4s-1.8-1.8-1.8-4c0-2.2 1.8-4 1.8-4z" />
      <path d="M9 9c0-2.2 1.8-4 4-4 2.2 0 4 4 4 4s-1.8 1.8-4 1.8C10.8 10.8 9 9 9 9z" />
      <path d="M12 16c-2.2 0-4-1.8-4-4 0-2.2 4-4 4-4s1.8 1.8 1.8 4c0 2.2-1.8 4-1.8 4z" />
    </svg>
  );
}

export function FinanceIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Ledger Card */}
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="M2 9.5h20" />
      {/* Rupee Symbol */}
      <path d="M6.5 13.5h4" />
      <path d="M6.5 15.5h3.5" />
      <path d="M6.5 13.5c1.4 0 2.2.4 2.2 1.6s-.8 1.6-2.2 1.6l2.8 2.8" />
      {/* Growth Metric indicator */}
      <path d="M14 17l2-2 3 3" />
      <path d="M19 15v3h-3" />
    </svg>
  );
}

export function RemindersIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      <circle cx="18" cy="5" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ReportsIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M3 3v18h18" />
      <rect x="6.5" y="12" width="3" height="6" rx="1" />
      <rect x="11.5" y="8" width="3" height="10" rx="1" />
      <rect x="16.5" y="5" width="3" height="13" rx="1" />
    </svg>
  );
}

export function BackupIcon({ className = 'h-5 w-5', ...props }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      <path d="M12 12v5" />
      <path d="M9.5 14.5L12 12l2.5 2.5" />
    </svg>
  );
}

import React from 'react';

/**
 * Ten lightweight, accessible, inline SVG illustrations with gentle CSS animations.
 * All CSS keyframes disable automatically under `prefers-reduced-motion: reduce`.
 */
export function CourseIllustration({ type }) {
  switch (type) {
    case 'book':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <g className="ll-anim-float">
            <path
              d="M18 22 C35 16, 52 18, 60 25 L60 63 C50 56, 35 56, 18 62 Z"
              fill="#ede9fe"
              stroke="#7c3aed"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M102 22 C85 16, 68 18, 60 25 L60 63 C70 56, 85 56, 102 62 Z"
              fill="#f5f3ff"
              stroke="#7c3aed"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              className="ll-anim-page"
              d="M60 25 C72 17, 86 17, 94 21 L94 56 C84 52, 70 53, 60 60 Z"
              fill="#ddd6fe"
              stroke="#6d28d9"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="28" y1="33" x2="49" y2="31" stroke="#a78bfa" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="28" y1="42" x2="49" y2="40" stroke="#c4b5fd" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'graph':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <line x1="30" y1="44" x2="60" y2="20" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
          <line x1="60" y1="20" x2="90" y2="42" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
          <line x1="30" y1="44" x2="64" y2="60" stroke="#a5b4fc" strokeWidth="3" strokeLinecap="round" />
          <line x1="64" y1="60" x2="90" y2="42" stroke="#99f6e4" strokeWidth="3" strokeLinecap="round" />
          <circle className="ll-anim-pulse" cx="30" cy="44" r="9" fill="#8b5cf6" />
          <circle className="ll-anim-float" cx="60" cy="20" r="10" fill="#6366f1" />
          <circle className="ll-anim-pulse" cx="90" cy="42" r="9" fill="#ec4899" />
          <circle className="ll-anim-float" cx="64" cy="60" r="8" fill="#14b8a6" />
        </svg>
      );

    case 'gears':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <g className="ll-anim-spin">
            <circle cx="46" cy="44" r="16" fill="#ede9fe" stroke="#7c3aed" strokeWidth="5" strokeDasharray="7 4" />
            <circle cx="46" cy="44" r="7" fill="#7c3aed" />
          </g>
          <g className="ll-anim-spin-rev">
            <circle cx="77" cy="31" r="12" fill="#ccfbf1" stroke="#0d9488" strokeWidth="4.5" strokeDasharray="6 3.5" />
            <circle cx="77" cy="31" r="5" fill="#0d9488" />
          </g>
        </svg>
      );

    case 'gift':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <rect x="34" y="34" width="52" height="34" rx="7" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
          <rect x="56" y="34" width="8" height="34" fill="#a855f7" />
          <g className="ll-anim-lid">
            <rect x="29" y="24" width="62" height="12" rx="5" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="2.5" />
            <path d="M60 24 C51 12, 42 18, 49 24 Z" fill="#ec4899" />
            <path d="M60 24 C69 12, 78 18, 71 24 Z" fill="#8b5cf6" />
          </g>
          <circle className="ll-anim-spark" cx="92" cy="18" r="3.5" fill="#f59e0b" />
        </svg>
      );

    case 'array':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <rect className="ll-anim-wave-1" x="14" y="28" width="20" height="28" rx="6" fill="#8b5cf6" />
          <rect className="ll-anim-wave-2" x="38" y="24" width="20" height="32" rx="6" fill="#6366f1" />
          <rect className="ll-anim-wave-3" x="62" y="28" width="20" height="28" rx="6" fill="#14b8a6" />
          <rect className="ll-anim-wave-4" x="86" y="22" width="20" height="34" rx="6" fill="#f59e0b" />
        </svg>
      );

    case 'grid':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <rect x="30" y="13" width="17" height="15" rx="4" fill="#ddd6fe" />
          <rect x="51" y="13" width="17" height="15" rx="4" fill="#c4b5fd" />
          <rect x="72" y="13" width="17" height="15" rx="4" fill="#ddd6fe" />
          <rect x="30" y="32" width="17" height="15" rx="4" fill="#c4b5fd" />
          <rect className="ll-anim-pulse" x="51" y="32" width="17" height="15" rx="4" fill="#7c3aed" />
          <rect x="72" y="32" width="17" height="15" rx="4" fill="#99f6e4" />
          <rect x="30" y="51" width="17" height="15" rx="4" fill="#ddd6fe" />
          <rect x="51" y="51" width="17" height="15" rx="4" fill="#99f6e4" />
          <rect x="72" y="51" width="17" height="15" rx="4" fill="#ddd6fe" />
        </svg>
      );

    case 'jagged':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <g className="ll-anim-slide">
            <rect x="18" y="16" width="84" height="11" rx="5.5" fill="#8b5cf6" />
          </g>
          <rect x="18" y="34" width="52" height="11" rx="5.5" fill="#14b8a6" />
          <g className="ll-anim-slide">
            <rect x="18" y="52" width="68" height="11" rx="5.5" fill="#6366f1" />
          </g>
        </svg>
      );

    case 'transform':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <rect x="14" y="26" width="28" height="28" rx="8" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
          <text x="28" y="45" textAnchor="middle" fill="#6d28d9" fontSize="13" fontWeight="800">
            x
          </text>
          <g className="ll-anim-slide">
            <path d="M49 40 H69 M64 34 L70 40 L64 46" stroke="#7c3aed" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          <rect className="ll-anim-pulse" x="78" y="26" width="28" height="28" rx="8" fill="#7c3aed" />
          <text x="92" y="45" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
            f(x)
          </text>
        </svg>
      );

    case 'flashcards':
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <rect x="34" y="20" width="56" height="38" rx="8" transform="rotate(-7 62 39)" fill="#ddd6fe" />
          <g className="ll-anim-float">
            <rect x="32" y="22" width="56" height="38" rx="8" fill="#ffffff" stroke="#7c3aed" strokeWidth="2.5" />
            <line x1="43" y1="36" x2="77" y2="36" stroke="#8b5cf6" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="43" y1="46" x2="66" y2="46" stroke="#c4b5fd" strokeWidth="3" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'trophy':
    default:
      return (
        <svg viewBox="0 0 120 80" className="w-24 h-16" aria-hidden="true">
          <g className="ll-anim-float">
            <path
              d="M42 18 H78 V34 C78 46, 69 52, 60 52 C51 52, 42 46, 42 34 Z"
              fill="#fbbf24"
              stroke="#d97706"
              strokeWidth="2.5"
            />
            <path d="M42 23 H32 C32 34, 37 38, 42 38" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M78 23 H88 C88 34, 83 38, 78 38" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="56" y="52" width="8" height="9" fill="#d97706" />
            <rect x="46" y="61" width="28" height="6" rx="3" fill="#7c3aed" />
          </g>
          <circle className="ll-anim-spark" cx="30" cy="18" r="3" fill="#8b5cf6" />
          <circle className="ll-anim-spark" cx="90" cy="16" r="3.5" fill="#14b8a6" />
        </svg>
      );
  }
}

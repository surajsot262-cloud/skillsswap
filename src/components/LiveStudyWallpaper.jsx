import React from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Lightweight, full-screen live study wallpaper rendered behind the Learning Dashboard
 * when enabled. Uses pure CSS + inline SVG only, with zero external assets.
 *
 * Moods:
 * - 'focus': Minimal movement, ultra-calm lavender/blue gradient with soft light rays
 * - 'calm': Soft moving clouds, lavender/blue/warm peach washes, and subtle drifting shapes
 * - 'night': Dim twilight palette with slowly twinkling stars and gentle aurora rays
 */
export function LiveStudyWallpaper({ enabled, mood = 'calm' }) {
  const reduceMotion = useReducedMotion();

  if (!enabled) return null;

  const isNight = mood === 'night';
  const isFocus = mood === 'focus';
  const isCalm = mood === 'calm';

  const bgGradient = isNight
    ? 'from-slate-950 via-indigo-950 to-purple-950'
    : isFocus
    ? 'from-indigo-50 via-purple-50/90 to-sky-50 dark:from-slate-950 dark:via-indigo-950/90 dark:to-slate-900'
    : 'from-purple-100/80 via-sky-50/90 to-orange-50/80 dark:from-slate-950 dark:via-purple-950/80 dark:to-slate-900';

  const staticMode = reduceMotion;

  return (
    <div
      aria-hidden="true"
      data-wallpaper-mood={mood}
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-br transition-colors duration-700 ${bgGradient}`}
    >
      {/* Ambient Lavender, Sky Blue & Warm Peach Glow Orbs */}
      <div
        className={`absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full blur-3xl ${
          isNight
            ? 'bg-indigo-600/20'
            : isFocus
            ? 'bg-purple-300/30 dark:bg-purple-700/20'
            : 'bg-purple-300/40 dark:bg-purple-700/25'
        }`}
      />
      <div
        className={`absolute top-1/3 -right-24 w-[380px] h-[380px] rounded-full blur-3xl ${
          isNight
            ? 'bg-sky-600/15'
            : isFocus
            ? 'bg-sky-200/35 dark:bg-sky-800/20'
            : 'bg-sky-200/45 dark:bg-sky-800/25'
        }`}
      />
      <div
        className={`absolute -bottom-24 left-1/3 w-[380px] h-[380px] rounded-full blur-3xl ${
          isNight
            ? 'bg-purple-700/15'
            : isFocus
            ? 'bg-orange-100/25 dark:bg-indigo-900/20'
            : 'bg-orange-200/40 dark:bg-amber-900/15'
        }`}
      />

      {/* Full-viewport Inline SVG Stage */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="wpRayGrad" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor={isNight ? '#818cf8' : '#ffffff'}
              stopOpacity={isNight ? '0.18' : '0.55'}
            />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wpCloudGrad" x1="0" y1="0" x2="1" y2="1">
            <stop
              offset="0%"
              stopColor={isNight ? '#312e81' : '#ffffff'}
              stopOpacity={isNight ? '0.28' : '0.68'}
            />
            <stop
              offset="100%"
              stopColor={isNight ? '#1e1b4b' : '#ede9fe'}
              stopOpacity={isNight ? '0.14' : '0.42'}
            />
          </linearGradient>
        </defs>

        {/* Gentle Light Rays */}
        <g className={staticMode ? '' : 'wp-ray'}>
          <polygon points="180,0 380,0 560,900 120,900" fill="url(#wpRayGrad)" />
          <polygon points="820,0 1050,0 1280,900 720,900" fill="url(#wpRayGrad)" />
        </g>

        {/* Slow-moving Clouds (prominent in Calm, subtle in Focus/Night) */}
        {(isCalm || isFocus) && (
          <>
            <g className={staticMode || isFocus ? '' : 'wp-cloud-1'} opacity={isFocus ? 0.45 : 0.85}>
              <path
                d="M120 210 C120 175, 165 155, 200 175 C220 140, 285 145, 300 182 C335 178, 365 202, 355 232 L120 232 Z"
                fill="url(#wpCloudGrad)"
              />
              <path
                d="M980 160 C980 128, 1020 112, 1055 130 C1078 96, 1142 104, 1155 138 C1190 135, 1218 158, 1208 186 L980 186 Z"
                fill="url(#wpCloudGrad)"
              />
            </g>
            <g className={staticMode || isFocus ? '' : 'wp-cloud-2'} opacity={isFocus ? 0.35 : 0.75}>
              <path
                d="M520 680 C520 648, 562 630, 598 648 C622 612, 690 618, 706 654 C740 650, 770 674, 758 704 L520 704 Z"
                fill="url(#wpCloudGrad)"
              />
            </g>
          </>
        )}

        {/* Subtle Floating Geometric Shapes (Calm & Focus) */}
        {!isNight && (
          <>
            <g className={staticMode ? '' : isFocus ? '' : 'wp-shape-1'} opacity={isFocus ? 0.3 : 0.55}>
              <circle cx="240" cy="610" r="24" fill="#c4b5fd" fillOpacity="0.4" />
              <rect
                x="1160"
                y="490"
                width="36"
                height="36"
                rx="10"
                transform="rotate(18 1178 508)"
                fill="#fed7aa"
                fillOpacity="0.5"
              />
            </g>
            <g className={staticMode ? '' : isFocus ? '' : 'wp-shape-2'} opacity={isFocus ? 0.25 : 0.5}>
              <circle cx="1280" cy="270" r="18" fill="#bae6fd" fillOpacity="0.55" />
              <circle cx="690" cy="140" r="14" fill="#ddd6fe" fillOpacity="0.6" />
            </g>
          </>
        )}

        {/* Softly Drifting Dots (All moods) & Twinkling Stars (Night) */}
        {[
          { cx: 140, cy: 120, r: isNight ? 2.6 : 4, cls: 'wp-star-1' },
          { cx: 360, cy: 290, r: isNight ? 2.1 : 3.5, cls: 'wp-star-2' },
          { cx: 580, cy: 95, r: isNight ? 2.8 : 4, cls: 'wp-star-3' },
          { cx: 810, cy: 240, r: isNight ? 2.2 : 3.5, cls: 'wp-star-1' },
          { cx: 1090, cy: 110, r: isNight ? 3 : 4.5, cls: 'wp-star-2' },
          { cx: 1320, cy: 360, r: isNight ? 2.3 : 3.5, cls: 'wp-star-3' },
          { cx: 190, cy: 760, r: isNight ? 2.5 : 4, cls: 'wp-star-2' },
          { cx: 470, cy: 520, r: isNight ? 2 : 3.2, cls: 'wp-star-3' },
          { cx: 920, cy: 620, r: isNight ? 2.7 : 4, cls: 'wp-star-1' },
          { cx: 1210, cy: 740, r: isNight ? 2.4 : 3.8, cls: 'wp-star-2' },
        ].map((star, idx) => (
          <circle
            key={idx}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            className={staticMode ? '' : star.cls}
            fill={isNight ? '#fef08a' : '#8b5cf6'}
            fillOpacity={isNight ? 0.78 : 0.24}
          />
        ))}
      </svg>
    </div>
  );
}

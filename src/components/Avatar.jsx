import React from 'react';
import { getInitials } from '../utils/format.js';

const SIZES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

export function Avatar({ name, color = '#6366f1', size = 'md', className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className={`inline-flex items-center justify-center rounded-full font-bold text-white shrink-0 shadow-sm ring-2 ring-white dark:ring-slate-900 select-none ${SIZES[size] || SIZES.md} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}

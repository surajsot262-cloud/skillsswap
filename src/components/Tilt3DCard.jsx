import React, { useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Interactive 3D perspective card wrapper with smooth pointer-tracking tilt
 * and subtle specular highlight glare. Disables tilt under `prefers-reduced-motion`.
 */
export function Tilt3DCard({ children, className = '', maxTilt = 7 }) {
  const reduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * maxTilt * 2;
    const rx = (0.5 - y) * maxTilt * 2;
    setTilt({
      rx,
      ry,
      gx: Math.round(x * 100),
      gy: Math.round(y * 100),
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: '950px' }}
      className="h-full"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${
            tilt.active ? 1.015 : 1
          })`,
          transformStyle: 'preserve-3d',
          transition: tilt.active
            ? 'transform 0.08s ease-out'
            : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative h-full ${className}`}
      >
        {/* Dynamic specular glare */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 58%)`,
            opacity: tilt.active ? 1 : 0,
            transition: 'opacity 0.25s ease',
          }}
          className="pointer-events-none absolute inset-0 rounded-2xl z-10"
        />
        {children}
      </div>
    </div>
  );
}

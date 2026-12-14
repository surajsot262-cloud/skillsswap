import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import * as THREE from 'three';

const MOOD_COLORS = {
  focus: { core: 0x6366f1, wire: 0xa5b4fc, sat: 0x38bdf8 },
  calm: { core: 0x8b5cf6, wire: 0xfdba74, sat: 0x2dd4bf },
  night: { core: 0xfbbf24, wire: 0x818cf8, sat: 0xf472b6 },
};

/**
 * Interactive 3D Knowledge Crystal & Orbiting Satellites for the Learning Dashboard sidebar.
 * Drag to spin 360° or click to pulse & boost rotation.
 */
export function SkillOrb3D({ mood = 'calm' }) {
  const reduceMotion = useReducedMotion();
  const mountRef = useRef(null);
  const stateRef = useRef({ dragging: false, lastX: 0, rotY: 0, boost: 0 });
  const [webglError, setWebglError] = useState(false);
  const [boosted, setBoosted] = useState(false);

  const handleBoost = () => {
    stateRef.current.boost = 8;
    setBoosted(true);
    setTimeout(() => setBoosted(false), 900);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let rafId = null;

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = container.clientWidth || 190;
    const height = 140;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.2, 4.2);

    const palette = MOOD_COLORS[mood] || MOOD_COLORS.calm;

    const ambient = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const orbGroup = new THREE.Group();
    scene.add(orbGroup);

    // Inner glowing crystal
    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.75, 0),
      new THREE.MeshStandardMaterial({
        color: palette.core,
        emissive: palette.core,
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.2,
        flatShading: true,
      })
    );
    orbGroup.add(crystal);

    // Outer geodesic wireframe cage
    const cage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.1, 1),
      new THREE.MeshBasicMaterial({
        color: palette.wire,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      })
    );
    orbGroup.add(cage);

    // Orbiting skill nodes
    const satMat = new THREE.MeshStandardMaterial({
      color: palette.sat,
      emissive: palette.sat,
      emissiveIntensity: 0.7,
    });
    const sat1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), satMat);
    const sat2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), satMat);
    orbGroup.add(sat1, sat2);

    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      if (!stateRef.current.dragging) {
        const speed = reduceMotion ? 0 : 0.65;
        stateRef.current.rotY += (speed + stateRef.current.boost) * dt;
        stateRef.current.boost = Math.max(0, stateRef.current.boost - dt * 10);
      }

      orbGroup.rotation.y = stateRef.current.rotY;
      if (!reduceMotion) {
        crystal.rotation.x += dt * 0.45;
        cage.rotation.z -= dt * 0.25;
        sat1.position.set(Math.cos(t * 1.8) * 1.4, Math.sin(t * 1.2) * 0.45, Math.sin(t * 1.8) * 1.4);
        sat2.position.set(Math.cos(t * 1.4 + 2) * 1.3, Math.cos(t * 1.6) * 0.6, Math.sin(t * 1.4 + 2) * 1.3);
      } else {
        sat1.position.set(1.35, 0.25, 0);
        sat2.position.set(-1.3, -0.25, 0);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, [mood, reduceMotion]);

  if (webglError) return null;

  return (
    <div className="hidden lg:block rounded-2xl bg-gradient-to-br from-purple-50/90 to-indigo-50/90 dark:from-slate-800/80 dark:to-purple-950/40 border border-purple-100 dark:border-slate-700 p-3 text-center">
      <div className="flex items-center justify-between text-[11px] font-bold text-purple-700 dark:text-purple-300 px-1">
        <span>3D Study Core</span>
        <span className="text-[10px] text-slate-400">Drag / Click</span>
      </div>
      <div
        ref={mountRef}
        onPointerDown={(e) => {
          stateRef.current.dragging = true;
          stateRef.current.lastX = e.clientX;
        }}
        onPointerMove={(e) => {
          if (!stateRef.current.dragging) return;
          const dx = e.clientX - stateRef.current.lastX;
          stateRef.current.rotY += dx * 0.025;
          stateRef.current.lastX = e.clientX;
        }}
        onPointerUp={() => {
          stateRef.current.dragging = false;
        }}
        onPointerLeave={() => {
          stateRef.current.dragging = false;
        }}
        onClick={handleBoost}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleBoost();
          }
        }}
        aria-label="Interactive 3D Study Crystal. Drag to rotate or click to boost energy."
        className="w-full h-[140px] cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded-xl"
      />
      <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400">
        <Sparkles className="w-3 h-3 text-purple-500" aria-hidden="true" />
        <span>{boosted ? 'Focus energy boosted!' : 'Syncs with study mood'}</span>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Coins, Sparkles } from 'lucide-react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D Golden Time-Credit Coin for the Wallet.
 * Drag to rotate 360° or click to trigger a high-speed celebratory coin flip.
 */
export function CreditCoin3D({ balance }) {
  const reduceMotion = useReducedMotion();
  const mountRef = useRef(null);
  const stateRef = useRef({ dragging: false, lastX: 0, rotY: 0, flipBoost: 0 });
  const [webglError, setWebglError] = useState(false);
  const [flippedMsg, setFlippedMsg] = useState(false);

  const triggerFlip = () => {
    stateRef.current.flipBoost = 16;
    setFlippedMsg(true);
    setTimeout(() => setFlippedMsg(false), 1200);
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

    const size = 136;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 0.2, 4.1);

    const ambient = new THREE.AmbientLight(0xfffbeb, 1.5);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.8, 10);
    rimLight.position.set(-3, -1, 2.5);
    scene.add(rimLight);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.72,
      roughness: 0.22,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.8,
      roughness: 0.25,
    });
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x818cf8,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.9,
      metalness: 0.4,
      roughness: 0.15,
    });

    const coin = new THREE.Group();
    scene.add(coin);

    // Main coin body
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.22, 40), goldMat);
    body.rotation.x = Math.PI / 2;
    coin.add(body);

    // Raised rims front & back
    const rimFront = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.075, 14, 40), edgeMat);
    rimFront.position.z = 0.11;
    coin.add(rimFront);

    const rimBack = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.075, 14, 40), edgeMat);
    rimBack.position.z = -0.11;
    coin.add(rimBack);

    // Center crystal star/diamond emblem
    const emblemFront = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), gemMat);
    emblemFront.scale.set(1, 1, 0.45);
    emblemFront.position.z = 0.12;
    coin.add(emblemFront);

    const emblemBack = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), gemMat);
    emblemBack.scale.set(1, 1, 0.45);
    emblemBack.position.z = -0.12;
    coin.add(emblemBack);

    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!stateRef.current.dragging) {
        const baseSpeed = reduceMotion ? 0 : 1.1;
        stateRef.current.rotY += (baseSpeed + stateRef.current.flipBoost) * dt;
        stateRef.current.flipBoost = Math.max(0, stateRef.current.flipBoost - dt * 18);
      }

      coin.rotation.y = stateRef.current.rotY;
      coin.rotation.x = reduceMotion ? 0.15 : Math.sin(elapsed * 1.5) * 0.15;
      coin.position.y = reduceMotion ? 0 : Math.sin(elapsed * 2.2) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    };
  }, [reduceMotion]);

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      {webglError ? (
        <div className="w-24 h-24 rounded-full bg-amber-400/20 border border-amber-200/50 flex items-center justify-center">
          <Coins className="w-10 h-10 text-amber-200" />
        </div>
      ) : (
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
          onClick={triggerFlip}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerFlip();
            }
          }}
          aria-label={`Interactive 3D Time-Credit Coin (${balance} credits). Click to flip or drag to spin.`}
          title="Drag to spin or click to flip 3D coin"
          className="w-[136px] h-[136px] cursor-grab active:cursor-grabbing rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        />
      )}
      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-white/90">
        <Sparkles className="w-3 h-3 text-amber-200" aria-hidden="true" />
        {flippedMsg ? '1 Credit = 1 Hour!' : 'Drag / Click 3D Coin'}
      </span>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bot, Hand, RotateCw, Sparkles } from 'lucide-react';
import * as THREE from 'three';
import { useStore } from '../store/useStore.js';

const ROBOT_MESSAGES = [
  'Hi! Drag me 360° in 3D or click Wave!',
  'Teach 1 hour, earn credits, learn anything!',
  'Try Focus Mode on your Learning Dashboard!',
  'Need study help? Ask Gemini AI below!',
];

export function RobotBuddy3D({ compact = false }) {
  const { selectedMember } = useStore();
  const reduceMotion = useReducedMotion();

  const mountRef = useRef(null);
  const actionRef = useRef({ mode: 'idle', timer: 0 });
  const pointerRef = useRef({ x: 0, y: 0, dragging: false, lastX: 0, rotY: 0.25, rotX: 0.08 });

  const [webglError, setWebglError] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const [activeAction, setActiveAction] = useState('idle');

  const triggerAction = (mode) => {
    actionRef.current = { mode, timer: 1.4 };
    setActiveAction(mode);
    setMsgIndex((i) => (i + 1) % ROBOT_MESSAGES.length);
    setBubbleVisible(true);
    setTimeout(() => {
      setActiveAction('idle');
    }, 1350);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let rafId = null;

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = container.clientWidth || 280;
    const height = container.clientHeight || 220;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 5.1);

    // 3-point studio lighting
    const ambient = new THREE.AmbientLight(0xe0e7ff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimPurple = new THREE.PointLight(0x8b5cf6, 2.2, 12);
    rimPurple.position.set(-3.2, 1.8, 2.5);
    scene.add(rimPurple);

    const rimTeal = new THREE.PointLight(0x14b8a6, 1.8, 12);
    rimTeal.position.set(3.2, -0.5, 2.2);
    scene.add(rimTeal);

    // Materials
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.28,
      metalness: 0.18,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      roughness: 0.3,
      metalness: 0.35,
    });
    const violetMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.25,
      metalness: 0.4,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.12,
      metalness: 0.65,
    });
    const glowCyanMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x14b8a6,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const glowGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.25,
    });

    // Root Robot Group
    const robot = new THREE.Group();
    scene.add(robot);

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.56, 1.05, 28), shellMat);
    torso.position.y = -0.25;
    robot.add(torso);

    // Torso Collar Ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 14, 32), accentMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.28;
    robot.add(collar);

    // Chest Energy Core
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 12, 28), violetMat);
    coreRing.position.set(0, -0.2, 0.63);
    robot.add(coreRing);

    const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glowCyanMat);
    coreCrystal.position.set(0, -0.2, 0.65);
    robot.add(coreCrystal);

    // Thruster Base Ring
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 14, 28), glowCyanMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.84;
    robot.add(baseRing);

    // Head Group (tracks cursor slightly)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.92, 0);
    robot.add(headGroup);

    const headMain = new THREE.Mesh(new THREE.SphereGeometry(0.66, 32, 24), shellMat);
    headMain.scale.set(1.12, 0.9, 0.95);
    headGroup.add(headMain);

    // Dark Glass Visor
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.52, 0.34), visorMat);
    visor.position.set(0, 0.02, 0.44);
    headGroup.add(visor);

    // Glowing Eyes
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), glowCyanMat);
    leftEye.scale.set(1, 1.25, 0.6);
    leftEye.position.set(-0.24, 0.06, 0.62);
    headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), glowCyanMat);
    rightEye.scale.set(1, 1.25, 0.6);
    rightEye.position.set(0.24, 0.06, 0.62);
    headGroup.add(rightEye);

    // Subtle Smile Bar
    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.04), glowGoldMat);
    smile.position.set(0, -0.14, 0.62);
    headGroup.add(smile);

    // Side Ear Pods
    const earGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.16, 20);
    const leftEar = new THREE.Mesh(earGeo, violetMat);
    leftEar.rotation.z = Math.PI / 2;
    leftEar.position.set(-0.76, 0.02, 0);
    headGroup.add(leftEar);

    const rightEar = new THREE.Mesh(earGeo, violetMat);
    rightEar.rotation.z = Math.PI / 2;
    rightEar.position.set(0.76, 0.02, 0);
    headGroup.add(rightEar);

    // Antenna
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.36, 12), accentMat);
    stem.position.set(0, 0.7, 0);
    headGroup.add(stem);

    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), glowGoldMat);
    beacon.position.set(0, 0.92, 0);
    headGroup.add(beacon);

    // Arms
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.84, 0.1, 0);
    robot.add(leftArmGroup);
    const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.45, 8, 16), shellMat);
    leftArm.position.y = -0.28;
    leftArmGroup.add(leftArm);
    const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), accentMat);
    leftHand.position.y = -0.58;
    leftArmGroup.add(leftHand);

    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.84, 0.1, 0);
    robot.add(rightArmGroup);
    const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.45, 8, 16), shellMat);
    rightArm.position.y = -0.28;
    rightArmGroup.add(rightArm);
    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), accentMat);
    rightHand.position.y = -0.58;
    rightArmGroup.add(rightHand);

    // Floating Orbiting Halo Rings
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.38, 0.022, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.45 })
    );
    orbitRing.rotation.x = Math.PI / 2.4;
    orbitRing.position.y = -0.15;
    robot.add(orbitRing);

    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Update action timer
      if (actionRef.current.timer > 0) {
        actionRef.current.timer = Math.max(0, actionRef.current.timer - dt);
        if (actionRef.current.timer === 0) {
          actionRef.current.mode = 'idle';
        }
      }

      const mode = actionRef.current.mode;

      // Gentle hover + core spin
      if (!reduceMotion) {
        robot.position.y = Math.sin(elapsed * 2.2) * 0.11;
        coreCrystal.rotation.y += dt * 1.8;
        orbitRing.rotation.z += dt * 0.7;
        beacon.scale.setScalar(1 + Math.sin(elapsed * 4) * 0.12);
      }

      // Pointer drag rotation + gentle idle sway
      const targetRotY =
        pointerRef.current.rotY +
        (mode === 'spin' ? actionRef.current.timer * 4.5 : 0) +
        (reduceMotion ? 0 : Math.sin(elapsed * 0.8) * 0.12);
      const targetRotX = pointerRef.current.rotX;

      robot.rotation.y += (targetRotY - robot.rotation.y) * 0.12;
      robot.rotation.x += (targetRotX - robot.rotation.x) * 0.12;

      // Head tracks mouse cursor subtly
      headGroup.rotation.y += (pointerRef.current.x * 0.35 - headGroup.rotation.y) * 0.1;
      headGroup.rotation.x += (-pointerRef.current.y * 0.2 - headGroup.rotation.x) * 0.1;

      // Waving / Jump arm choreography
      if (mode === 'wave') {
        rightArmGroup.rotation.z = 2.4 + Math.sin(elapsed * 16) * 0.38;
        leftArmGroup.rotation.z = -0.25;
      } else if (mode === 'spin') {
        robot.position.y = Math.abs(Math.sin(elapsed * 6)) * 0.38;
        rightArmGroup.rotation.z = 0.85;
        leftArmGroup.rotation.z = -0.85;
      } else {
        const idleSwing = reduceMotion ? 0 : Math.sin(elapsed * 2) * 0.08;
        rightArmGroup.rotation.z = 0.18 + idleSwing;
        leftArmGroup.rotation.z = -0.18 - idleSwing;
      }

      // Periodic quick blink
      const blinkCycle = elapsed % 4.2;
      const eyeScaleY = !reduceMotion && blinkCycle > 4.05 ? 0.15 : 1.25;
      leftEye.scale.y = eyeScaleY;
      rightEye.scale.y = eyeScaleY;

      renderer.render(scene, camera);
    };

    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 280;
      const h = container.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, [reduceMotion]);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current.x = nx;
    pointerRef.current.y = -ny;

    if (pointerRef.current.dragging) {
      const dx = e.clientX - pointerRef.current.lastX;
      pointerRef.current.rotY += dx * 0.015;
      pointerRef.current.lastX = e.clientX;
    }
  };

  const handlePointerDown = (e) => {
    pointerRef.current.dragging = true;
    pointerRef.current.lastX = e.clientX;
  };

  const handlePointerUp = () => {
    pointerRef.current.dragging = false;
  };

  return (
    <div
      aria-label="Interactive 3D Robot Companion"
      className={`relative rounded-3xl bg-gradient-to-br from-indigo-50/90 via-white/95 to-teal-50/90 dark:from-slate-900/90 dark:via-slate-900 dark:to-indigo-950/50 border border-indigo-200/80 dark:border-slate-800 shadow-lg overflow-hidden ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Top Badge */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100/90 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
          <Bot className="w-3.5 h-3.5" aria-hidden="true" />
          3D Robot Buddy
        </span>
        <span className="text-[10px] font-semibold text-slate-400">
          Drag to rotate 360°
        </span>
      </div>

      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        {bubbleVisible && (
          <motion.div
            key={msgIndex}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mx-auto max-w-[260px] text-center px-3 py-1.5 rounded-2xl bg-white/95 dark:bg-slate-800/95 border border-indigo-100 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
          >
            {msgIndex === 0
              ? `Hey ${selectedMember.name.split(' ')[0]}! Drag me 360° in 3D!`
              : ROBOT_MESSAGES[msgIndex]}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D WebGL Canvas Stage */}
      {webglError ? (
        <div className="h-44 flex flex-col items-center justify-center text-center gap-2 text-slate-500">
          <Bot className="w-14 h-14 text-indigo-500" />
          <span className="text-xs font-semibold">3D Robot Buddy</span>
        </div>
      ) : (
        <div
          ref={mountRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onClick={() => {
            if (activeAction === 'idle') triggerAction('wave');
          }}
          className={`w-full cursor-grab active:cursor-grabbing select-none ${
            compact ? 'h-40' : 'h-48'
          }`}
        />
      )}

      {/* Interactive 3D Controls */}
      <div className="flex items-center justify-center gap-2 pt-1">
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          onClick={() => triggerAction('wave')}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
            activeAction === 'wave'
              ? 'bg-indigo-600 text-white'
              : 'bg-white dark:bg-slate-800 border border-indigo-200 dark:border-slate-700 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50'
          }`}
        >
          <Hand className="w-3.5 h-3.5" aria-hidden="true" />
          Wave
        </motion.button>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          onClick={() => triggerAction('spin')}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
            activeAction === 'spin'
              ? 'bg-teal-600 text-white'
              : 'bg-white dark:bg-slate-800 border border-teal-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 hover:bg-teal-50'
          }`}
        >
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          3D Spin
        </motion.button>

        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          onClick={() => setMsgIndex((i) => (i + 1) % ROBOT_MESSAGES.length)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-purple-200 dark:border-slate-700 text-purple-700 dark:text-purple-300 hover:bg-purple-50 text-xs font-bold transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Tip
        </motion.button>
      </div>
    </div>
  );
}

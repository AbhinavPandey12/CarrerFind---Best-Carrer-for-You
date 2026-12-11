'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThemeMode } from '@/lib/useThemeMode';
import { throttleRaf } from '@/lib/perf';

const DARK_PALETTE = [
  new THREE.Color('#818cf8'),
  new THREE.Color('#c084fc'),
  new THREE.Color('#34d399'),
  new THREE.Color('#38bdf8'),
];

const LIGHT_PALETTE = [
  new THREE.Color('#4338ca'),
  new THREE.Color('#6d28d9'),
  new THREE.Color('#047857'),
  new THREE.Color('#2563eb'),
];

function createSoftCircleTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.75)');
  gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export default function ThreeAmbientCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isLight } = useThemeMode();
  const isLightRef = useRef(isLight);
  const themeUpdateRef = useRef<((light: boolean) => void) | null>(null);

  useEffect(() => {
    isLightRef.current = isLight;
    themeUpdateRef.current?.(isLight);
  }, [isLight]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 18;

    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
      seeds[i] = Math.random() * Math.PI * 2;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const colorAttr = new THREE.BufferAttribute(colors, 3);
    particleGeometry.setAttribute('color', colorAttr);

    const spriteTexture = createSoftCircleTexture();
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.36,
      map: spriteTexture || undefined,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Subtle geometric lattice in the far background
    const latticeGeom = new THREE.IcosahedronGeometry(7.5, 1);
    const wireframeGeom = new THREE.WireframeGeometry(latticeGeom);
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.08,
    });
    const lattice = new THREE.LineSegments(wireframeGeom, wireframeMat);
    lattice.position.set(6, -1.5, -8);
    scene.add(lattice);

    const secondaryGeom = new THREE.OctahedronGeometry(4.2, 1);
    const secondaryWireGeom = new THREE.WireframeGeometry(secondaryGeom);
    const secondaryMat = new THREE.LineBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.06,
    });
    const secondaryLattice = new THREE.LineSegments(secondaryWireGeom, secondaryMat);
    secondaryLattice.position.set(-7.5, 3, -9);
    scene.add(secondaryLattice);

    const fog = new THREE.FogExp2(0x0b0f19, 0.028);
    scene.fog = fog;

    let renderOnce: (() => void) | null = null;

    const applyThemeColors = (light: boolean) => {
      const activePalette = light ? LIGHT_PALETTE : DARK_PALETTE;

      for (let i = 0; i < particleCount; i++) {
        const c = activePalette[i % activePalette.length];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      colorAttr.needsUpdate = true;

      particleMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      particleMaterial.opacity = light ? 0.24 : 0.55;
      particleMaterial.size = light ? 0.28 : 0.36;
      particleMaterial.needsUpdate = true;

      wireframeMat.color.set(light ? '#4338ca' : '#6366f1');
      wireframeMat.opacity = light ? 0.065 : 0.09;
      secondaryMat.color.set(light ? '#059669' : '#10b981');
      secondaryMat.opacity = light ? 0.055 : 0.07;

      fog.color.setHex(light ? 0xf8fafc : 0x0b0f19);
      fog.density = light ? 0.022 : 0.028;

      if (prefersReducedMotion) {
        renderOnce?.();
      }
    };

    themeUpdateRef.current = applyThemeColors;
    applyThemeColors(isLightRef.current);

    let mouseX = 0;
    let mouseY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let lastWidth = window.innerWidth;
    let lastHeight = window.innerHeight;
    const handleResize = throttleRaf(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === lastWidth && h === lastHeight) return;
      lastWidth = w;
      lastHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReducedMotion) {
        renderOnce?.();
      }
    });
    window.addEventListener('resize', handleResize);

    let animationFrameId = 0;
    const clock = new THREE.Clock();
    const posAttr = particleGeometry.getAttribute('position') as THREE.BufferAttribute;

    const drawFrame = () => {
      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (!prefersReducedMotion) {
        particles.rotation.y = elapsed * 0.018;
        particles.rotation.x = Math.sin(elapsed * 0.12) * 0.04;

        lattice.rotation.y = elapsed * 0.05;
        lattice.rotation.x = elapsed * 0.03;

        secondaryLattice.rotation.y = -elapsed * 0.06;
        secondaryLattice.rotation.z = elapsed * 0.035;

        for (let i = 0; i < particleCount; i++) {
          const baseY = posAttr.getY(i);
          posAttr.setY(i, baseY + Math.sin(elapsed * 0.7 + seeds[i]) * 0.0025);
        }
        posAttr.needsUpdate = true;
      }

      camera.position.x += (mouseX * 0.85 - camera.position.x) * 0.035;
      camera.position.y += (-mouseY * 0.55 - camera.position.y) * 0.035;
      camera.lookAt(0, 0, -2);

      renderer.render(scene, camera);
    };
    renderOnce = drawFrame;

    const renderFrame = () => {
      if (document.hidden || prefersReducedMotion) {
        animationFrameId = 0;
        return;
      }
      animationFrameId = requestAnimationFrame(renderFrame);
      drawFrame();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
      } else if (!prefersReducedMotion && animationFrameId === 0) {
        renderFrame();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (prefersReducedMotion) {
      drawFrame();
    } else {
      renderFrame();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      handleResize.cancel();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      themeUpdateRef.current = null;
      particleGeometry.dispose();
      particleMaterial.dispose();
      spriteTexture?.dispose();
      latticeGeom.dispose();
      wireframeGeom.dispose();
      wireframeMat.dispose();
      secondaryGeom.dispose();
      secondaryWireGeom.dispose();
      secondaryMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}

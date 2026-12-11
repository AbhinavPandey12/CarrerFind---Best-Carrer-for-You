'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useThemeMode } from '@/lib/useThemeMode';
import { throttleRaf } from '@/lib/perf';

/**
 * Interactive Three.js 3D Career Constellation rendered inside the Home hero.
 * Adapts lighting, orbital ring contrast, node saturation, and blending smoothly
 * between Dark and Light themes.
 */
export default function ThreeHeroConstellation() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isLight } = useThemeMode();
  const isLightRef = useRef(isLight);
  const applyThemeRef = useRef<((light: boolean) => void) | null>(null);

  useEffect(() => {
    isLightRef.current = isLight;
    applyThemeRef.current?.(isLight);
  }, [isLight]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 15.5);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Three orbital career domain rings (Tech, Business, Emerging)
    const ringConfigs = [
      { radius: 4.8, tube: 0.022, tiltX: Math.PI / 2.7, tiltY: 0.25 },
      { radius: 6.1, tube: 0.018, tiltX: -Math.PI / 3.2, tiltY: -0.45 },
      { radius: 7.3, tube: 0.015, tiltX: Math.PI / 5, tiltY: 0.7 },
    ];

    const ringGeoms: THREE.TorusGeometry[] = [];
    const ringMats: THREE.MeshBasicMaterial[] = [];
    const rings: THREE.Mesh[] = [];

    ringConfigs.forEach((cfg) => {
      const geom = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.35,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.rotation.x = cfg.tiltX;
      mesh.rotation.y = cfg.tiltY;
      rootGroup.add(mesh);
      ringGeoms.push(geom);
      ringMats.push(mat);
      rings.push(mesh);
    });

    // Career domain nodes placed along the orbital paths
    const nodeCount = 24;
    const nodeGeom = new THREE.SphereGeometry(0.16, 16, 16);
    const haloGeom = new THREE.SphereGeometry(0.32, 16, 16);
    const nodeMats: THREE.MeshBasicMaterial[] = [];
    const haloMats: THREE.MeshBasicMaterial[] = [];
    const nodeMeshes: THREE.Mesh[] = [];
    const nodeOrbitMeta: { ringIdx: number; angle: number; speed: number; radius: number }[] = [];

    for (let i = 0; i < nodeCount; i++) {
      const ringIdx = i % 3;
      const cfg = ringConfigs[ringIdx];
      const angle = (i / nodeCount) * Math.PI * 2 + ringIdx * 0.8;
      const speed = (0.14 + (i % 4) * 0.04) * (ringIdx % 2 === 0 ? 1 : -1);

      const mat = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        transparent: true,
        opacity: 0.25,
      });

      const node = new THREE.Mesh(nodeGeom, mat);
      const halo = new THREE.Mesh(haloGeom, haloMat);
      node.add(halo);
      rings[ringIdx].add(node);

      node.position.set(Math.cos(angle) * cfg.radius, Math.sin(angle) * cfg.radius, 0);

      nodeMats.push(mat);
      haloMats.push(haloMat);
      nodeMeshes.push(node);
      nodeOrbitMeta.push({ ringIdx, angle, speed, radius: cfg.radius });
    }

    // Central faceted career core
    const coreGeom = new THREE.IcosahedronGeometry(2.1, 1);
    const coreWireGeom = new THREE.WireframeGeometry(coreGeom);
    const coreMat = new THREE.LineBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.28,
    });
    const coreMesh = new THREE.LineSegments(coreWireGeom, coreMat);
    rootGroup.add(coreMesh);

    const innerCoreGeom = new THREE.OctahedronGeometry(1.15, 0);
    const innerCoreMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const innerCore = new THREE.Mesh(innerCoreGeom, innerCoreMat);
    rootGroup.add(innerCore);

    // Connecting filaments across outer nodes in world-local space
    const linePositions = new Float32Array(nodeCount * 6);
    const filamentGeom = new THREE.BufferGeometry();
    filamentGeom.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    const filamentMat = new THREE.LineBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.16,
    });
    const filaments = new THREE.LineSegments(filamentGeom, filamentMat);
    rootGroup.add(filaments);

    let renderOnce: (() => void) | null = null;

    const applyTheme = (light: boolean) => {
      const domainColors = light
        ? ['#4338ca', '#b45309', '#047857']
        : ['#818cf8', '#fbbf24', '#34d399'];
      const ringColors = light
        ? ['#4f46e5', '#d97706', '#059669']
        : ['#6366f1', '#f59e0b', '#10b981'];

      ringMats.forEach((mat, idx) => {
        mat.color.set(ringColors[idx]);
        mat.opacity = light ? 0.22 : 0.34;
      });

      nodeMats.forEach((mat, idx) => {
        mat.color.set(domainColors[idx % 3]);
      });

      haloMats.forEach((mat, idx) => {
        mat.color.set(domainColors[idx % 3]);
        mat.opacity = light ? 0.16 : 0.28;
      });

      coreMat.color.set(light ? '#4338ca' : '#818cf8');
      coreMat.opacity = light ? 0.18 : 0.28;

      innerCoreMat.color.set(light ? '#6d28d9' : '#a855f7');
      innerCoreMat.opacity = light ? 0.15 : 0.24;

      filamentMat.color.set(light ? '#4f46e5' : '#818cf8');
      filamentMat.opacity = light ? 0.12 : 0.18;

      if (prefersReducedMotion) {
        renderOnce?.();
      }
    };

    applyThemeRef.current = applyTheme;
    applyTheme(isLightRef.current);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let lastWidth = width;
    let lastHeight = height;
    const handleResize = throttleRaf(() => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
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

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    let isInView = true;
    const clock = new THREE.Clock();
    const tempV1 = new THREE.Vector3();
    const tempV2 = new THREE.Vector3();
    const invRoot = new THREE.Matrix4();
    const attr = filamentGeom.getAttribute('position') as THREE.BufferAttribute;

    const drawFrame = () => {
      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();

      if (!prefersReducedMotion) {
        coreMesh.rotation.y = t * 0.18;
        coreMesh.rotation.x = Math.sin(t * 0.25) * 0.2;
        innerCore.rotation.y = -t * 0.28;
        innerCore.rotation.z = t * 0.15;

        rings[0].rotation.z = t * 0.08;
        rings[1].rotation.z = -t * 0.06;
        rings[2].rotation.z = t * 0.045;

        for (let i = 0; i < nodeCount; i++) {
          const meta = nodeOrbitMeta[i];
          const a = meta.angle + t * meta.speed;
          nodeMeshes[i].position.set(Math.cos(a) * meta.radius, Math.sin(a) * meta.radius, 0);
          const pulse = 1 + Math.sin(t * 2 + i) * 0.14;
          nodeMeshes[i].scale.setScalar(pulse);
        }
      }

      rootGroup.rotation.y += (pointerX * 0.28 - rootGroup.rotation.y) * 0.04;
      rootGroup.rotation.x += (pointerY * 0.16 - rootGroup.rotation.x) * 0.04;
      rootGroup.updateMatrixWorld(true);

      // Update connecting filaments between sequential nodes across rings (reusing invRoot)
      invRoot.copy(rootGroup.matrixWorld).invert();
      for (let i = 0; i < nodeCount; i++) {
        const nextIdx = (i + 1) % nodeCount;
        nodeMeshes[i].getWorldPosition(tempV1).applyMatrix4(invRoot);
        nodeMeshes[nextIdx].getWorldPosition(tempV2).applyMatrix4(invRoot);
        attr.setXYZ(i * 2, tempV1.x, tempV1.y, tempV1.z);
        attr.setXYZ(i * 2 + 1, tempV2.x, tempV2.y, tempV2.z);
      }
      attr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    renderOnce = drawFrame;

    const animate = () => {
      if (document.hidden || !isInView || prefersReducedMotion) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      drawFrame();
    };

    const syncLoopState = () => {
      if (document.hidden || !isInView || prefersReducedMotion) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rafId === 0) {
        animate();
      }
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isInView = entries.some((e) => e.isIntersecting);
              syncLoopState();
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(container);

    document.addEventListener('visibilitychange', syncLoopState);

    if (prefersReducedMotion) {
      drawFrame();
    } else {
      animate();
    }

    return () => {
      cancelAnimationFrame(rafId);
      handleResize.cancel();
      intersectionObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncLoopState);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      applyThemeRef.current = null;
      ringGeoms.forEach((g) => g.dispose());
      ringMats.forEach((m) => m.dispose());
      nodeGeom.dispose();
      haloGeom.dispose();
      nodeMats.forEach((m) => m.dispose());
      haloMats.forEach((m) => m.dispose());
      coreGeom.dispose();
      coreWireGeom.dispose();
      coreMat.dispose();
      innerCoreGeom.dispose();
      innerCoreMat.dispose();
      filamentGeom.dispose();
      filamentMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-90"
    />
  );
}

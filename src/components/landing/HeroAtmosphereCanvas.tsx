'use client';

import React, { useEffect, useRef } from 'react';

/**
 * Kanvas 2D ultra-ringan (~1 KB, 0 dependency Three.js) untuk pendaran partikel
 * cahaya hangat keemasan (warm brass motes) dengan parallax kursor halus.
 * Dibatasi ~30fps dan otomatis berhenti saat Hero di luar layar atau tab tidak aktif.
 */
export function HeroAtmosphereCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const conn = (navigator as any)?.connection;
    if (conn?.saveData) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    host.appendChild(canvas);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      host.removeChild(canvas);
      return;
    }

    let width = Math.max(1, host.clientWidth);
    let height = Math.max(1, host.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);

    const resize = () => {
      if (!host) return;
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Jumlah partikel adaptif (lebih sedikit di mobile agar ekstra ringan)
    const count = width < 768 ? 24 : 44;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.4,
      vy: 0.18 + Math.random() * 0.34,
      vx: (Math.random() - 0.5) * 0.14,
      depth: 0.35 + Math.random() * 0.65,
      alpha: 0.28 + Math.random() * 0.45,
    }));

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 28;
      targetY = (e.clientY / window.innerHeight - 0.5) * 18;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    let isVisible = true;
    let rafId = 0;
    let lastTime = 0;
    const FRAME_INTERVAL_MS = 1000 / 30; // 30fps cukup sangat halus untuk partikel ambient

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      if (now - lastTime < FRAME_INTERVAL_MS) return;
      lastTime = now;

      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const drawX = p.x + currentX * p.depth;
        const drawY = p.y + currentY * p.depth;

        const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, p.r * 3.2);
        grad.addColorStop(0, `rgba(255, 243, 205, ${p.alpha})`);
        grad.addColorStop(0.45, `rgba(223, 201, 168, ${p.alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(223, 201, 168, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(host);

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="absolute inset-0 z-[2] pointer-events-none opacity-85"
    />
  );
}

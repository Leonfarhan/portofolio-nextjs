'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from '@/lib/gsap';
import { usePortfolio } from './PortfolioProvider';
import styles from './CustomCursor.module.css';

type CursorMode = 'hidden' | 'idle' | 'interactive' | 'pill';

export function CustomCursor() {
  const pathname = usePathname();
  const { reducedMotion } = usePortfolio();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const resetContextRef = useRef<() => void>(() => {});
  const [label, setLabel] = useState('');

  useEffect(() => {
    resetContextRef.current();
  }, [pathname]);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const pill = pillRef.current;
    if (!dot || !ring || !pill) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !fine) {
      gsap.set([dot, ring], { opacity: 0 });
      gsap.set(pill, { scale: 0, opacity: 0 });
      return;
    }

    const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
    const pillX = gsap.quickTo(pill, 'x', { duration: 0.16, ease: 'power3.out' });
    const pillY = gsap.quickTo(pill, 'y', { duration: 0.16, ease: 'power3.out' });

    let inside = false;
    let lastX = -100;
    let lastY = -100;
    let mode: CursorMode = 'hidden';
    let scrollRaf = 0;

    const applyMode = (nextMode: CursorMode) => {
      if (!inside) {
        mode = 'hidden';
        gsap.to([dot, ring], { opacity: 0, duration: 0.16, overwrite: 'auto' });
        gsap.to(pill, { scale: 0, opacity: 0, duration: 0.14, overwrite: 'auto' });
        return;
      }

      if (mode === nextMode) return;
      mode = nextMode;

      if (mode === 'pill') {
        gsap.to(dot, { opacity: 0, scale: 0.5, duration: 0.14, overwrite: 'auto' });
        gsap.to(ring, { opacity: 0, scale: 0.8, duration: 0.14, overwrite: 'auto' });
        gsap.to(pill, { scale: 1, opacity: 1, duration: 0.22, ease: 'power3.out', overwrite: 'auto' });
      } else if (mode === 'interactive') {
        gsap.to(dot, { opacity: 1, scale: 0.8, duration: 0.14, overwrite: 'auto' });
        gsap.to(ring, {
          opacity: 0.9,
          scale: 1.28,
          borderColor: 'rgba(255, 85, 0, 0.9)',
          duration: 0.2,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(pill, { scale: 0, opacity: 0, duration: 0.14, overwrite: 'auto' });
      } else {
        gsap.to(dot, { opacity: 1, scale: 1, duration: 0.16, overwrite: 'auto' });
        gsap.to(ring, {
          opacity: 0.78,
          scale: 1,
          borderColor: 'rgba(255, 85, 0, 0.55)',
          duration: 0.2,
          ease: 'power3.out',
          overwrite: 'auto',
        });
        gsap.to(pill, { scale: 0, opacity: 0, duration: 0.14, overwrite: 'auto' });
      }
    };

    const evaluateAt = (x: number, y: number) => {
      const hit = document.elementFromPoint(x, y);
      const pillTarget = hit?.closest<HTMLElement>('[data-cursor]');
      if (pillTarget?.dataset.cursor) {
        const nextLabel = pillTarget.dataset.cursor;
        setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
        applyMode('pill');
        return;
      }
      const interactive = hit?.closest('a, button, [role="button"]');
      applyMode(interactive ? 'interactive' : 'idle');
    };

    resetContextRef.current = () => {
      setLabel('');
      if (inside) {
        mode = 'hidden';
        applyMode('idle');
      } else {
        mode = 'hidden';
        gsap.to(pill, { scale: 0, opacity: 0, duration: 0.12, overwrite: 'auto' });
      }
    };

    const onMove = (event: PointerEvent) => {
      const wasInside = inside;
      lastX = event.clientX;
      lastY = event.clientY;

      if (!wasInside) {
        inside = true;
        gsap.set([dot, ring, pill], { x: lastX, y: lastY });
      }

      dotX(lastX);
      dotY(lastY);
      ringX(lastX);
      ringY(lastY);
      pillX(lastX);
      pillY(lastY);
      evaluateAt(lastX, lastY);
    };

    const onDown = (event: PointerEvent) => {
      if (!inside) {
        inside = true;
        gsap.set([dot, ring, pill], { x: event.clientX, y: event.clientY });
        evaluateAt(event.clientX, event.clientY);
      }

      if (mode === 'pill') {
        gsap.fromTo(
          pill,
          { scale: 0.9 },
          { scale: 1, duration: 0.24, ease: 'power2.out', overwrite: 'auto' },
        );
      } else {
        const targetScale = mode === 'interactive' ? 1.28 : 1;
        gsap.fromTo(
          ring,
          { scale: targetScale * 0.9 },
          { scale: targetScale, duration: 0.24, ease: 'power2.out', overwrite: 'auto' },
        );
      }
    };

    const onScroll = () => {
      if (scrollRaf || !inside) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        evaluateAt(lastX, lastY);
      });
    };

    const onLeave = () => {
      inside = false;
      applyMode('hidden');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', onLeave);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('mouseleave', onLeave);
      gsap.set([dot, ring], { opacity: 0 });
      gsap.set(pill, { scale: 0, opacity: 0 });
    };
  }, [reducedMotion]);

  return (
    <>
      <div ref={dotRef} className={styles.dot} aria-hidden="true" />
      <div ref={ringRef} className={styles.ring} aria-hidden="true" />
      <div ref={pillRef} className={styles.pill} aria-hidden="true">
        <span>{label}</span>
        {label ? <span>→</span> : null}
      </div>
    </>
  );
}

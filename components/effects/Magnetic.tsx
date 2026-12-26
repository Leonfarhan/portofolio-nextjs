'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from '@/lib/gsap';
import { usePortfolio } from '@/components/layout/PortfolioProvider';

type MagneticProps = {
  children: ReactNode;
  strength?: number;
  className?: string;
};

export function Magnetic({ children, strength = 0.28, className }: MagneticProps) {
  const { reducedMotion } = usePortfolio();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !fine) {
      gsap.set(el, { clearProps: 'transform' });
      return;
    }

    const moveX = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const moveY = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width * 0.5);
      const relY = event.clientY - (rect.top + rect.height * 0.5);
      moveX(relX * strength);
      moveY(relY * strength);
    };

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.85,
        ease: 'elastic.out(1, 0.42)',
        overwrite: 'auto',
      });
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);

    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [strength, reducedMotion]);

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{ display: 'inline-flex', willChange: 'transform' }}
    >
      {children}
    </div>
  );
}

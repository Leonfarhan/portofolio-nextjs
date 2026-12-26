'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './KineticMarquee.module.css';

type KineticMarqueeProps = {
  items: string[];
  secondaryItems?: string[];
  tone: 'vermilion' | 'obsidian';
  baseSpeed?: number;
  secondarySpeed?: number;
};

export function KineticMarquee({
  items,
  secondaryItems,
  tone,
  baseSpeed = 120,
  secondarySpeed = 95,
}: KineticMarqueeProps) {
  const { subscribeScroll, reducedMotion } = usePortfolio();
  const bandRef = useRef<HTMLElement>(null);
  const skew1Ref = useRef<HTMLDivElement>(null);
  const track1Ref = useRef<HTMLDivElement>(null);
  const group1Ref = useRef<HTMLDivElement>(null);
  const skew2Ref = useRef<HTMLDivElement>(null);
  const track2Ref = useRef<HTMLDivElement>(null);
  const group2Ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);
  const velocityBoostRef = useRef(0);
  const dirRef = useRef(1);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const band = bandRef.current;
    const skew1El = skew1Ref.current;
    const track1 = track1Ref.current;
    const group1 = group1Ref.current;
    const skew2El = skew2Ref.current;
    const track2 = track2Ref.current;
    const group2 = group2Ref.current;
    if (!band || !skew1El || !track1 || !group1) return;

    if (reducedMotion) return;

    let offset1 = 0;
    let offset2 = 0;
    let width1 = group1.getBoundingClientRect().width || 1;
    let width2 = group2?.getBoundingClientRect().width || 1;
    let sepRotation = 0;

    const updateWidths = () => {
      width1 = group1.getBoundingClientRect().width || 1;
      if (group2) width2 = group2.getBoundingClientRect().width || 1;
    };
    const ro = new ResizeObserver(updateWidths);
    ro.observe(group1);
    if (group2) ro.observe(group2);

    const skew1 = gsap.quickTo(skew1El, 'skewX', { duration: 0.3, ease: 'power3.out' });
    const skew2 = skew2El ? gsap.quickTo(skew2El, 'skewX', { duration: 0.3, ease: 'power3.out' }) : null;
    const seps = band.querySelectorAll<HTMLElement>('[data-marquee-sep]');
    let isSkewed = false;

    const unsub = subscribeScroll(({ velocity, direction }) => {
      if (Math.abs(velocity) > 0.2) {
        velocityBoostRef.current = Math.min(650, Math.abs(velocity) * 20);
        dirRef.current = direction >= 0 ? 1 : -1;
        const sk = Math.max(-8, Math.min(8, velocity * 0.28));
        isSkewed = true;
        skew1(-sk);
        skew2?.(sk);
      }
    });

    const tick = (_time: number, deltaTime: number) => {
      if (pausedRef.current) return;
      const dt = Math.min(0.05, deltaTime / 1000);
      velocityBoostRef.current *= Math.pow(0.88, dt * 60);
      if (isSkewed && velocityBoostRef.current < 1.5) {
        isSkewed = false;
        skew1(0);
        skew2?.(0);
      }
      const hoverMul = hoveredRef.current ? 0.28 : 1;

      const speed1 = (baseSpeed + velocityBoostRef.current) * hoverMul;
      offset1 -= speed1 * dirRef.current * dt;
      if (offset1 <= -width1) offset1 += width1;
      if (offset1 > 0) offset1 -= width1;
      gsap.set(track1, { x: offset1 });

      if (track2 && group2) {
        const speed2 = (secondarySpeed + velocityBoostRef.current * 0.85) * hoverMul;
        offset2 += speed2 * dirRef.current * dt;
        if (offset2 >= 0) offset2 -= width2;
        if (offset2 <= -width2) offset2 += width2;
        gsap.set(track2, { x: offset2 });
      }

      if (seps.length > 0 && velocityBoostRef.current > 10) {
        sepRotation = (sepRotation + velocityBoostRef.current * 0.35 * dirRef.current * dt) % 360;
        gsap.set(seps, { rotation: sepRotation });
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      unsub();
      ro.disconnect();
      gsap.set([skew1El, track1], { clearProps: 'transform' });
      if (skew2El) gsap.set(skew2El, { clearProps: 'transform' });
      if (track2) gsap.set(track2, { clearProps: 'transform' });
      if (seps.length > 0) gsap.set(seps, { clearProps: 'transform' });
    };
  }, [baseSpeed, secondarySpeed, subscribeScroll, reducedMotion]);

  const sepClass = tone === 'vermilion' ? styles.sepVermilion : styles.sepObsidian;

  const renderGroup = (
    list: string[],
    isClone: boolean,
    ref?: React.RefObject<HTMLDivElement>,
    outlined?: boolean,
  ) => (
    <div
      ref={isClone ? undefined : ref}
      className={isClone ? `${styles.group} ${styles.groupClone}` : styles.group}
      aria-hidden={isClone || outlined ? true : undefined}
    >
      {list.map((text, idx) => (
        <span
          key={`${isClone ? 'c' : 'o'}-${outlined ? '2' : '1'}-${idx}`}
          className={outlined ? `${styles.item} ${styles.itemOutlined}` : styles.item}
        >
          <span>{text}</span>
          <span className={sepClass} data-marquee-sep="" aria-hidden="true">
            +
          </span>
        </span>
      ))}
    </div>
  );

  const handleTogglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      pausedRef.current = next;
      if (next) {
        if (skew1Ref.current) gsap.killTweensOf(skew1Ref.current);
        if (skew2Ref.current) gsap.killTweensOf(skew2Ref.current);
        velocityBoostRef.current = 0;
      }
      return next;
    });
  };

  return (
    <section
      ref={bandRef}
      className={`${styles.band} ${tone === 'vermilion' ? styles.vermilion : styles.obsidian} ${secondaryItems ? styles.dualBand : ''}`}
      aria-label={tone === 'vermilion' ? 'Engineering disciplines ticker' : 'Highlights and metrics ticker'}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
    >
      <div className={styles.rows}>
        <div className={styles.viewport}>
          <div ref={skew1Ref}>
            <div ref={track1Ref} className={styles.track}>
              {renderGroup(items, false, group1Ref, false)}
              {renderGroup(items, true, undefined, false)}
              {renderGroup(items, true, undefined, false)}
            </div>
          </div>
        </div>

        {secondaryItems && secondaryItems.length > 0 ? (
          <div className={styles.viewport} aria-hidden="true">
            <div ref={skew2Ref}>
              <div ref={track2Ref} className={styles.track}>
                {renderGroup(secondaryItems, false, group2Ref, true)}
                {renderGroup(secondaryItems, true, undefined, true)}
                {renderGroup(secondaryItems, true, undefined, true)}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className={styles.toggleWrap}>
        <button
          type="button"
          className={`${styles.toggle} mono`}
          onClick={handleTogglePause}
        >
          {paused ? 'PLAY' : 'PAUSE'}
        </button>
      </div>
    </section>
  );
}

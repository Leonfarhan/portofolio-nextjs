'use client';

import { useEffect, useRef, useState } from 'react';
import { EASE_EDITORIAL, gsap } from '@/lib/gsap';
import { Monogram } from './Monogram';
import styles from './Preloader.module.css';

type PreloaderProps = {
  onRevealStart: () => void;
  onDone: () => void;
};

export function Preloader({ onRevealStart, onDone }: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const topHalfRef = useRef<HTMLDivElement>(null);
  const bottomHalfRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLSpanElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLSpanElement>(null);
  const statusLabelRef = useRef<HTMLSpanElement>(null);
  const [hidden, setHidden] = useState(false);
  const revealCalled = useRef(false);
  const doneCalled = useRef(false);

  useEffect(() => {
    const triggerReveal = () => {
      if (revealCalled.current) return;
      revealCalled.current = true;
      onRevealStart();
    };

    const finish = () => {
      if (doneCalled.current) return;
      doneCalled.current = true;
      triggerReveal();
      onDone();
    };

    const overlay = overlayRef.current;
    const topHalf = topHalfRef.current;
    const bottomHalf = bottomHalfRef.current;
    const seam = seamRef.current;
    const center = centerRef.current;
    const status = statusRef.current;
    const markCurtain = curtainRef.current;
    const pct = pctRef.current;
    const caption = captionRef.current;
    const statusLabel = statusLabelRef.current;

    if (
      !overlay ||
      !topHalf ||
      !bottomHalf ||
      !seam ||
      !center ||
      !status ||
      !markCurtain ||
      !pct ||
      !caption ||
      !statusLabel
    ) {
      return;
    }

    const progress = { value: 0 };
    const tl = gsap.timeline();

    tl.to(
      progress,
      {
        value: 100,
        duration: 0.72,
        ease: 'power3.inOut',
        onUpdate: () => {
          const v = progress.value / 100;
          gsap.set(seam, { scaleX: v });
          gsap.set(markCurtain, { scaleX: Math.max(0, 1 - v) });
          pct.textContent = `${String(Math.round(progress.value)).padStart(2, '0')}`;
        },
      },
      0,
    );

    tl.to(
      statusLabel,
      {
        duration: 0.68,
        scrambleText: {
          text: 'SYSTEM READY — 07 WORKS',
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789—',
          speed: 0.6,
        },
      },
      0.06,
    );

    tl.to(
      caption,
      {
        duration: 0.7,
        scrambleText: {
          text: 'SOFTWARE ENGINEER',
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·—',
          speed: 0.55,
        },
      },
      0.04,
    );

    tl.to(
      [center, status],
      {
        scale: 1.08,
        opacity: 0,
        duration: 0.24,
        ease: 'power2.in',
      },
      0.76,
    );

    tl.to(seam, { opacity: 0, duration: 0.18, ease: 'power1.out' }, 0.78);

    tl.add(() => {
      gsap.set(overlay, { pointerEvents: 'none' });
    }, 0.78);

    tl.to(
      topHalf,
      { yPercent: -102, duration: 0.66, ease: EASE_EDITORIAL },
      0.8,
    );

    tl.to(
      bottomHalf,
      { yPercent: 102, duration: 0.66, ease: EASE_EDITORIAL },
      0.8,
    );

    tl.call(triggerReveal, undefined, '-=0.45');
    tl.call(() => {
      setHidden(true);
      finish();
    });

    return () => {
      tl.kill();
    };
  }, [onDone, onRevealStart]);

  if (hidden) return null;

  return (
    <div
      id="lo"
      ref={overlayRef}
      className={styles.overlay}
      role="status"
      aria-label="Loading portfolio"
    >
      <div ref={topHalfRef} className={`${styles.half} ${styles.topHalf}`} aria-hidden="true">
        <div className={styles.frameTop} />
      </div>
      <div ref={bottomHalfRef} className={`${styles.half} ${styles.bottomHalf}`} aria-hidden="true">
        <div className={styles.frameBottom} />
      </div>

      <span ref={seamRef} className={styles.seam} aria-hidden="true" />

      <div ref={centerRef} className={styles.center}>
        <div className={styles.markWrap}>
          <Monogram className={styles.mark} />
          <span ref={curtainRef} className={styles.markCurtain} aria-hidden="true" />
        </div>
        <span ref={pctRef} className={styles.giantPct}>
          00
        </span>
        <span ref={captionRef} className={`${styles.caption} mono`}>
          INITIALIZING
        </span>
      </div>

      <div ref={statusRef} className={`${styles.status} mono`}>
        <span ref={statusLabelRef}>INITIALIZING</span>
        <span className={styles.tag}>FA / 2026</span>
      </div>
    </div>
  );
}

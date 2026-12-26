'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { projects } from '@/data/site';
import { Monogram } from '@/components/ui/Monogram';
import { RollText } from '@/components/ui/RollText';
import { usePortfolio } from './PortfolioProvider';
import styles from './TopRail.module.css';

function formatJakartaTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export function TopRail() {
  const { openAbout, scrollToTarget, subscribeScroll, reducedMotion } = usePortfolio();
  const headerRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLSpanElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [pct, setPct] = useState(0);
  const [clock, setClock] = useState('');

  const projectCount = String(projects.length).padStart(2, '0');

  useEffect(() => {
    const header = headerRef.current;
    if (header) header.inert = !visible;
  }, [visible]);

  useEffect(() => {
    setClock(formatJakartaTime());
    const id = window.setInterval(() => setClock(formatJakartaTime()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const line = progressLineRef.current;
    const setScaleX = line ? gsap.quickSetter(line, 'scaleX') : null;

    const update = (scrollY: number) => {
      const threshold = window.innerHeight * 0.65;
      setVisible(scrollY > threshold);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / max));
      setScaleX?.(ratio);
      const rounded = Math.round(ratio * 100);
      setPct((prev) => (prev === rounded ? prev : rounded));
    };

    update(window.scrollY);
    const unsubscribe = subscribeScroll(({ scroll }) => update(scroll));
    return () => unsubscribe();
  }, [subscribeScroll]);

  const handleMarkEnter = () => {
    if (reducedMotion || !markRef.current) return;
    gsap.to(markRef.current, {
      rotation: -8,
      scale: 1.08,
      duration: 0.28,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleMarkLeave = () => {
    if (!markRef.current) return;
    gsap.to(markRef.current, {
      rotation: 0,
      scale: 1,
      duration: 0.52,
      ease: 'elastic.out(1, 0.42)',
      overwrite: 'auto',
    });
  };

  const handleMarkClick = () => {
    if (!reducedMotion && markRef.current) {
      gsap.fromTo(
        markRef.current,
        { rotation: 0 },
        { rotation: 360, duration: 0.62, ease: 'power3.out', overwrite: 'auto' },
      );
    }
    scrollToTarget(0);
  };

  return (
    <header
      ref={headerRef}
      id="top-rail"
      className={visible ? `${styles.rail} ${styles.visible}` : styles.rail}
    >
      <div className={styles.left}>
        <button
          type="button"
          className={styles.markBtn}
          onClick={handleMarkClick}
          onPointerEnter={handleMarkEnter}
          onPointerLeave={handleMarkLeave}
          aria-label="Scroll back to top"
        >
          <span ref={markRef} style={{ display: 'inline-flex' }}>
            <Monogram className={styles.mark} />
          </span>
        </button>
        {clock ? <span className={`${styles.clock} mono`}>JKT {clock}</span> : null}
      </div>

      <div className={styles.right}>
        <nav aria-label="Sticky" className={styles.nav}>
          <button type="button" onClick={() => scrollToTarget('#ho-wo')}>
            <RollText>{`WORKS (${projectCount})`}</RollText>
          </button>
          <button
            type="button"
            className={styles.stackNavItem}
            onClick={() => scrollToTarget('#ho-st')}
          >
            <RollText>STACK</RollText>
          </button>
          <button type="button" onClick={openAbout}>
            <RollText>PROFILE</RollText>
          </button>
        </nav>
        <span className={`${styles.progressPct} mono`}>{String(pct).padStart(2, '0')}%</span>
      </div>

      <span ref={progressLineRef} className={styles.progressLine} aria-hidden="true" />
    </header>
  );
}

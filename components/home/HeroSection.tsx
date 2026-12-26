'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { EASE_EDITORIAL, EASE_EXPO_OUT, SplitText, gsap } from '@/lib/gsap';
import { aboutData, heroData, projects, site } from '@/data/site';
import { AsciiSilhouette } from '@/components/effects/AsciiSilhouette';
import { Magnetic } from '@/components/effects/Magnetic';
import { RollText } from '@/components/ui/RollText';
import { SilkBackground } from '@/components/effects/SilkBackground';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './HeroSection.module.css';

const STAT_CONFIGS = [
  { target: 8.4, decimals: 1, suffix: 'K+' },
  { target: 960, decimals: 0, suffix: 'K+' },
  { target: 21.4, decimals: 1, suffix: 'K+' },
  { target: 3.5, decimals: 1, suffix: 'K+' },
];

function formatJkt(): string {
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

export function HeroSection() {
  const { openAbout, scrollToTarget, revealReady, transitionVersion, reducedMotion } =
    usePortfolio();
  const stageRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const bgGridWrapRef = useRef<HTMLDivElement>(null);
  const heroTopRef = useRef<HTMLDivElement>(null);
  const firstWordOuterRef = useRef<HTMLDivElement>(null);
  const firstWordParallaxRef = useRef<HTMLDivElement>(null);
  const secondWordOuterRef = useRef<HTMLDivElement>(null);
  const secondWordParallaxRef = useRef<HTMLDivElement>(null);
  const tagOuterRef = useRef<HTMLDivElement>(null);
  const tagParallaxRef = useRef<HTMLDivElement>(null);
  const tagInnerRef = useRef<HTMLDivElement>(null);
  const tagStackRef = useRef<HTMLSpanElement>(null);
  const lowerBandRef = useRef<HTMLDivElement>(null);
  const lowerRuleWrapRef = useRef<HTMLDivElement>(null);
  const lowerRuleFillRef = useRef<HTMLSpanElement>(null);
  const manifestoRef = useRef<HTMLParagraphElement>(null);
  const utilityRef = useRef<HTMLDivElement>(null);
  const crosshairRef = useRef<HTMLSpanElement>(null);
  const pulseDotRef = useRef<HTMLSpanElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const morphLayerRef = useRef<HTMLDivElement>(null);
  const morphTiltRef = useRef<HTMLDivElement>(null);
  const morphImgWrapRef = useRef<HTMLDivElement>(null);
  const zoomGrainRef = useRef<HTMLDivElement>(null);
  const zoomScrimRef = useRef<HTMLDivElement>(null);
  const panelWrapRef = useRef<HTMLDivElement>(null);
  const ledgerHeadingRef = useRef<HTMLHeadingElement>(null);
  const firstCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const secondCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const countedRef = useRef(false);

  const [morphActive, setMorphActive] = useState(false);
  const [silkPaused, setSilkPaused] = useState(false);
  const silkPausedRef = useRef(false);
  const [clock, setClock] = useState('');

  const projectCount = String(projects.length).padStart(2, '0');
  const firstChars = site.firstName.split('');
  const lastChars = site.lastName.split('');

  useEffect(() => {
    setClock(formatJkt());
    const id = window.setInterval(() => setClock(formatJkt()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Ambient living GSAP motion (rotating crosshair, pulsing dot, scanline, periodic wordmark wave)
  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      if (crosshairRef.current) {
        gsap.to(crosshairRef.current, { rotation: 360, duration: 9, repeat: -1, ease: 'none' });
      }
      if (pulseDotRef.current) {
        gsap.to(pulseDotRef.current, {
          scale: 1.65,
          opacity: 0.4,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    });

    const pulseId = window.setInterval(() => {
      if (window.scrollY > window.innerHeight * 0.35) return;
      const chars = [...firstCharRefs.current, ...secondCharRefs.current].filter(
        (el): el is HTMLSpanElement => Boolean(el),
      );
      if (chars.length === 0) return;
      gsap.to(chars, {
        y: -8,
        color: '#FF5500',
        duration: 0.22,
        stagger: 0.03,
        ease: 'power2.out',
        yoyo: true,
        repeat: 1,
        overwrite: 'auto',
        onComplete: () => {
          gsap.set(chars, { clearProps: 'color' });
        },
      });
    }, 5500);

    return () => {
      window.clearInterval(pulseId);
      ctx.revert();
    };
  }, [reducedMotion]);

  // Viewport-wide live 3D mouse parallax on Hero typography, vermilion tag, grid & portrait
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !fine) return;

    const firstEl = firstWordParallaxRef.current;
    const secondEl = secondWordParallaxRef.current;
    const tagEl = tagParallaxRef.current;
    const tiltEl = morphTiltRef.current;
    if (!firstEl || !secondEl || !tagEl) return;

    const fX = gsap.quickTo(firstEl, 'x', { duration: 0.55, ease: 'power3.out' });
    const fY = gsap.quickTo(firstEl, 'y', { duration: 0.55, ease: 'power3.out' });
    const sX = gsap.quickTo(secondEl, 'x', { duration: 0.55, ease: 'power3.out' });
    const sY = gsap.quickTo(secondEl, 'y', { duration: 0.55, ease: 'power3.out' });
    const tX = gsap.quickTo(tagEl, 'x', { duration: 0.5, ease: 'power3.out' });
    const tY = gsap.quickTo(tagEl, 'y', { duration: 0.5, ease: 'power3.out' });
    const tRotY = gsap.quickTo(tagEl, 'rotationY', { duration: 0.5, ease: 'power3.out' });
    const tRotX = gsap.quickTo(tagEl, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const pX = tiltEl ? gsap.quickTo(tiltEl, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
    const pY = tiltEl ? gsap.quickTo(tiltEl, 'y', { duration: 0.6, ease: 'power3.out' }) : null;

    const onMove = (event: globalThis.PointerEvent) => {
      if (window.scrollY >= window.innerHeight * 0.6) return;
      const nx = (event.clientX / window.innerWidth) * 2 - 1;
      const ny = (event.clientY / window.innerHeight) * 2 - 1;
      fX(nx * 22);
      fY(ny * 12);
      sX(nx * -26);
      sY(ny * 14);
      tX(nx * 18);
      tY(ny * 14);
      tRotY(nx * 9);
      tRotX(ny * -7);
      if (pX && pY) {
        pX(nx * -16);
        pY(ny * -12);
      }
    };

    const onLeave = () => {
      fX(0);
      fY(0);
      sX(0);
      sY(0);
      tX(0);
      tY(0);
      tRotY(0);
      tRotX(0);
      pX?.(0);
      pY?.(0);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  // Piano-wave elastic bounce on FARHAN / ALWAHID letters
  const handleCharHover = (word: 'first' | 'second', idx: number) => {
    if (reducedMotion) return;
    const list = word === 'first' ? firstCharRefs.current : secondCharRefs.current;
    const center = list[idx];
    if (center) {
      gsap.killTweensOf(center);
      gsap
        .timeline()
        .to(center, { y: -22, scaleY: 1.2, color: '#FF5500', duration: 0.14, ease: 'power2.out' })
        .to(center, { y: 0, scaleY: 1, color: '#F3F1EC', duration: 0.68, ease: 'elastic.out(1, 0.36)' });
    }
    [idx - 1, idx + 1].forEach((nIdx) => {
      const neighbor = list[nIdx];
      if (!neighbor) return;
      gsap.killTweensOf(neighbor);
      gsap
        .timeline()
        .to(neighbor, { y: -10, scaleY: 1.08, color: '#FF8A50', duration: 0.16, ease: 'power2.out' })
        .to(neighbor, { y: 0, scaleY: 1, color: '#F3F1EC', duration: 0.62, ease: 'elastic.out(1, 0.38)' });
    });
  };

  // Hover micro-scramble on vermilion Software Engineer badge
  const handleTagHover = () => {
    if (reducedMotion) return;
    const stackEl = tagStackRef.current;
    if (!stackEl) return;
    gsap.killTweensOf(stackEl);
    gsap.to(stackEl, {
      duration: 0.56,
      scrambleText: {
        text: heroData.tagStack,
        chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·',
        speed: 0.68,
      },
    });
  };

  // Interactive 3D tilt on Hero portrait anchor frame
  const handlePortraitMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(anchor, {
      rotationY: nx * 18,
      rotationX: -ny * 15,
      transformPerspective: 900,
      duration: 0.32,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handlePortraitLeave = () => {
    const anchor = anchorRef.current;
    if (anchor) {
      gsap.to(anchor, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.72,
        ease: 'elastic.out(1, 0.42)',
        overwrite: 'auto',
      });
    }
  };

  // Zero-dead-zone scroll-scrubbed split-open morph (outer wrappers own ScrollTrigger!)
  useEffect(() => {
    const stage = stageRef.current;
    const sticky = stickyRef.current;
    const bgGridWrap = bgGridWrapRef.current;
    const heroTop = heroTopRef.current;
    const firstOuter = firstWordOuterRef.current;
    const secondOuter = secondWordOuterRef.current;
    const tagOuter = tagOuterRef.current;
    const lowerBand = lowerBandRef.current;
    const lowerRuleWrap = lowerRuleWrapRef.current;
    const utility = utilityRef.current;
    const anchor = anchorRef.current;
    const morphLayer = morphLayerRef.current;
    const morphImgWrap = morphImgWrapRef.current;
    const zoomGrain = zoomGrainRef.current;
    const zoomScrim = zoomScrimRef.current;
    const panelWrap = panelWrapRef.current;

    if (
      !stage ||
      !sticky ||
      !bgGridWrap ||
      !heroTop ||
      !firstOuter ||
      !secondOuter ||
      !tagOuter ||
      !lowerBand ||
      !lowerRuleWrap ||
      !utility ||
      !anchor ||
      !morphLayer ||
      !morphImgWrap ||
      !zoomGrain ||
      !zoomScrim ||
      !panelWrap
    ) {
      return;
    }

    if (reducedMotion) {
      setMorphActive(false);
      gsap.set(
        [utility, firstOuter, secondOuter, tagOuter, lowerRuleWrap, bgGridWrap, anchor, heroTop],
        { clearProps: 'transform,opacity,visibility,pointer-events' },
      );
      gsap.set(lowerBand.querySelectorAll('[data-fade-out]'), { clearProps: 'transform,opacity,visibility' });
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 769px)', () => {
      setMorphActive(true);
      countedRef.current = false;

      const statCells = panelWrap.querySelectorAll('[data-stat-cell]');
      const ledgerItems = panelWrap.querySelectorAll('[data-ledger-item]');
      const expRows = panelWrap.querySelectorAll('[data-exp-row]');
      const expRules = panelWrap.querySelectorAll('[data-exp-rule]');
      const statValues = panelWrap.querySelectorAll<HTMLElement>('[data-stat-value]');
      const headingEl = ledgerHeadingRef.current;
      const headingSplit = headingEl
        ? SplitText.create(headingEl, { type: 'lines', mask: 'lines', aria: 'auto' })
        : null;

      const runCounters = () => {
        if (countedRef.current) return;
        countedRef.current = true;
        statValues.forEach((node, idx) => {
          const cfg = STAT_CONFIGS[idx];
          if (!cfg) return;
          const proxy = { n: 0 };
          gsap.to(proxy, {
            n: cfg.target,
            duration: 0.85,
            delay: idx * 0.05,
            ease: 'power3.out',
            overwrite: 'auto',
            onUpdate: () => {
              const formatted =
                cfg.decimals > 0 ? proxy.n.toFixed(cfg.decimals) : String(Math.round(proxy.n));
              node.textContent = `${formatted}${cfg.suffix}`;
            },
            onComplete: () => {
              node.textContent = heroData.heroMetrics[idx]?.value ?? node.textContent;
            },
          });
        });
      };

      const measureAnchor = () => {
        const sr = sticky.getBoundingClientRect();
        const ar = anchor.getBoundingClientRect();
        const top = Math.max(0, ar.top - sr.top);
        const right = Math.max(0, sr.right - ar.right);
        const bottom = Math.max(0, sr.bottom - ar.bottom);
        const left = Math.max(0, ar.left - sr.left);
        const dx = (ar.left + ar.right) / 2 - (sr.left + sr.width / 2);
        const dy = (ar.top + ar.bottom) / 2 - (sr.top + sr.height / 2);
        const coverScale = Math.max(ar.width / sr.width, ar.height / sr.height);
        return {
          clip: `inset(${top}px ${right}px ${bottom}px ${left}px)`,
          dx,
          dy,
          scale: Math.max(0.24, coverScale * 1.12),
        };
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (self.progress >= 0.36) runCounters();
            else if (self.progress < 0.12) countedRef.current = false;

            const shouldPauseSilk = self.progress >= 0.34;
            if (silkPausedRef.current !== shouldPauseSilk) {
              silkPausedRef.current = shouldPauseSilk;
              setSilkPaused(shouldPauseSilk);
            }
          },
        },
      });

      // Stage 1 (0.00 -> 0.38): aggressive kinetic split
      tl.to(utility, { y: -36, autoAlpha: 0, ease: 'power1.in', duration: 0.2 }, 0);
      tl.to(firstOuter, { x: '-28vw', rotation: -3.5, autoAlpha: 0, ease: 'power2.in', duration: 0.38 }, 0);
      tl.to(secondOuter, { x: '28vw', rotation: 3.5, autoAlpha: 0, ease: 'power2.in', duration: 0.38 }, 0);
      tl.to(tagOuter, { x: '-18vw', rotation: -3, autoAlpha: 0, ease: 'power2.in', duration: 0.3 }, 0);
      tl.to(
        lowerBand.querySelectorAll('[data-fade-out]'),
        { y: 34, autoAlpha: 0, ease: 'power1.in', duration: 0.24 },
        0,
      );
      tl.fromTo(
        lowerRuleWrap,
        { scaleX: 1, autoAlpha: 1 },
        { scaleX: 0, autoAlpha: 0, ease: 'power1.in', duration: 0.22 },
        0,
      );
      tl.to(bgGridWrap, { autoAlpha: 0, ease: 'power1.in', duration: 0.28 }, 0.04);
      tl.to(anchor, { autoAlpha: 0, ease: 'power1.in', duration: 0.12 }, 0.04);
      tl.set(heroTop, { pointerEvents: 'none' }, 0.28);

      // Stage 2 (0.02 -> 0.46): seamless portrait expansion, then subtle parallax through 1.0
      tl.fromTo(
        morphLayer,
        { clipPath: () => measureAnchor().clip },
        { clipPath: 'inset(0px 0px 0px 0px)', ease: 'power2.inOut', duration: 0.44 },
        0.02,
      );
      tl.fromTo(
        morphImgWrap,
        {
          x: () => measureAnchor().dx,
          y: () => measureAnchor().dy,
          scale: () => measureAnchor().scale,
          yPercent: 0,
        },
        { x: 0, y: 0, scale: 1.0, yPercent: 0, ease: 'power2.inOut', duration: 0.44 },
        0.02,
      );
      tl.to(morphImgWrap, { scale: 1.14, yPercent: -4, ease: 'none', duration: 0.54 }, 0.46);
      tl.fromTo(zoomGrain, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.34 }, 0.14);
      tl.fromTo(zoomScrim, { opacity: 0 }, { opacity: 1, ease: 'none', duration: 0.32 }, 0.2);

      // Stage 3 (0.34 -> 0.74): Career & Impact Ledger enters immediately (zero dead zone!)
      tl.fromTo(panelWrap, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', duration: 0.1 }, 0.34);
      tl.set(panelWrap, { pointerEvents: 'auto' }, 0.38);

      if (headingSplit && headingSplit.lines.length > 0) {
        tl.fromTo(
          headingSplit.lines,
          { yPercent: 115 },
          { yPercent: 0, stagger: 0.04, ease: 'power3.out', duration: 0.28 },
          0.35,
        );
      }
      if (ledgerItems.length > 0) {
        tl.fromTo(
          ledgerItems,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.035, ease: 'power2.out', duration: 0.26 },
          0.36,
        );
      }
      if (statCells.length > 0) {
        tl.fromTo(
          statCells,
          { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            stagger: 0.04,
            ease: 'power3.out',
            duration: 0.28,
          },
          0.38,
        );
      }
      if (expRules.length > 0) {
        tl.fromTo(
          expRules,
          { scaleX: 0 },
          { scaleX: 1, stagger: 0.03, ease: 'power2.out', duration: 0.28 },
          0.38,
        );
      }
      if (expRows.length > 0) {
        tl.fromTo(
          expRows,
          { x: 75, skewX: -5, opacity: 0 },
          { x: 0, skewX: 0, opacity: 1, stagger: 0.035, ease: 'power3.out', duration: 0.3 },
          0.38,
        );
      }

      return () => {
        silkPausedRef.current = false;
        setSilkPaused(false);
        headingSplit?.revert();
      };
    });

    mm.add('(max-width: 768px)', () => {
      silkPausedRef.current = false;
      setSilkPaused(false);
      setMorphActive(false);
    });

    return () => mm.revert();
  }, [reducedMotion]);

  // Dramatic 3D Hero intro choreography (inner elements only — zero clash with ScrollTrigger!)
  useEffect(() => {
    const heroTop = heroTopRef.current;
    const tagInner = tagInnerRef.current;
    const tagStack = tagStackRef.current;
    const lowerRuleFill = lowerRuleFillRef.current;
    const manifesto = manifestoRef.current;
    const anchor = anchorRef.current;
    const morphLayer = morphLayerRef.current;
    if (!heroTop) return;

    const chars = heroTop.querySelectorAll('[data-hero-char]');
    const intros = heroTop.querySelectorAll('[data-hero-intro]');

    if (reducedMotion) {
      gsap.set(chars, { clearProps: 'transform,opacity' });
      gsap.set(intros, { clearProps: 'transform,opacity' });
      if (tagInner) gsap.set(tagInner, { clearProps: 'clip-path' });
      if (lowerRuleFill) gsap.set(lowerRuleFill, { clearProps: 'transform' });
      if (morphLayer) gsap.set(morphLayer, { clearProps: 'opacity' });
      return;
    }

    if (!revealReady) {
      gsap.set(chars, { yPercent: 125, rotationX: -65, transformPerspective: 800 });
      gsap.set(intros, { y: 20, opacity: 0 });
      if (tagInner) gsap.set(tagInner, { clipPath: 'inset(0% 100% 0% 0%)' });
      if (lowerRuleFill) gsap.set(lowerRuleFill, { scaleX: 0 });
      if (morphLayer) gsap.set(morphLayer, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const manifestoSplit = manifesto
        ? SplitText.create(manifesto, { type: 'lines', mask: 'lines', aria: 'none' })
        : null;

      const tl = gsap.timeline();
      tl.fromTo(
        chars,
        { yPercent: 125, rotationX: -65, transformPerspective: 800 },
        {
          yPercent: 0,
          rotationX: 0,
          duration: 1.02,
          stagger: 0.028,
          ease: EASE_EXPO_OUT,
          clearProps: 'transform',
        },
        0,
      );

      if (tagInner) {
        tl.fromTo(
          tagInner,
          { clipPath: 'inset(0% 100% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.85,
            ease: EASE_EDITORIAL,
            clearProps: 'clip-path',
          },
          0.14,
        );
      }

      if (tagStack) {
        tl.to(
          tagStack,
          {
            duration: 0.9,
            scrambleText: {
              text: heroData.tagStack,
              chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·',
              speed: 0.55,
            },
          },
          0.22,
        );
      }

      if (lowerRuleFill) {
        tl.fromTo(
          lowerRuleFill,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.95, ease: EASE_EDITORIAL },
          0.2,
        );
      }

      tl.fromTo(
        intros,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.07,
          ease: EASE_EXPO_OUT,
          clearProps: 'transform,opacity',
        },
        0.18,
      );

      if (manifestoSplit && manifestoSplit.lines.length > 0) {
        tl.fromTo(
          manifestoSplit.lines,
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 0.85,
            stagger: 0.08,
            ease: EASE_EXPO_OUT,
            clearProps: 'transform',
          },
          0.24,
        );
      }

      if (morphLayer) {
        tl.fromTo(morphLayer, { opacity: 0 }, { opacity: 1, duration: 0.75, ease: 'power2.out' }, 0.24);
      } else if (anchor) {
        tl.fromTo(
          anchor,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.95,
            ease: EASE_EDITORIAL,
            clearProps: 'clip-path',
          },
          0.24,
        );
      }

      return () => {
        manifestoSplit?.revert();
      };
    }, heroTop);

    return () => ctx.revert();
  }, [revealReady, transitionVersion, reducedMotion]);

  const ledgerContent = (isDesktop: boolean) => (
    <div className={styles.ledgerGrid}>
      <div className={styles.ledgerLeft}>
        <span className={`${styles.eyebrow} mono`} data-ledger-item="">
          {heroData.ledgerEyebrow}
        </span>
        <h2 ref={isDesktop ? ledgerHeadingRef : undefined} className={styles.ledgerHeading}>
          {heroData.ledgerHeading}
        </h2>
        <div className={styles.statsGrid}>
          {heroData.heroMetrics.map((m) => (
            <div key={m.label} className={styles.statCell} data-stat-cell={isDesktop ? '' : undefined}>
              <span className={styles.statValue} data-stat-value={isDesktop ? '' : undefined}>
                {m.value}
              </span>
              <span className={`${styles.statLabel} mono`}>{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.ledgerRight}>
        <ul className={styles.expList}>
          {aboutData.experience.map((item) => (
            <li key={item.company} className={styles.expRow} data-exp-row="">
              <span className={`${styles.expNum} mono`}>{item.number}</span>
              <div className={styles.expMain}>
                <span className={styles.expCompany}>{item.shortName}</span>
                <span className={`${styles.expRole} mono`}>{item.title}</span>
              </div>
              <span className={`${styles.expPeriod} mono`}>{item.period}</span>
              <span className={styles.expRule} data-exp-rule="" aria-hidden="true" />
            </li>
          ))}
        </ul>
        <div data-ledger-item="">
          <Magnetic strength={0.28}>
            <button type="button" className={styles.profileBtn} onClick={openAbout} data-cursor="PROFILE">
              <RollText hoverColor="#08080A">OPEN FULL PROFILE</RollText>
              <span aria-hidden="true">→</span>
            </button>
          </Magnetic>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="ho-he"
      className={morphActive ? `${styles.hero} ${styles.morphActive}` : styles.hero}
      aria-labelledby="ho-he-0-ti"
    >
      <div ref={stageRef} className={styles.stage}>
        <div ref={stickyRef} className={styles.stageSticky}>
          <div ref={bgGridWrapRef} className={styles.bgGridWrap} aria-hidden="true">
            <SilkBackground variant="hero" paused={silkPaused} />
          </div>

          <div ref={morphLayerRef} className={styles.morphLayer} aria-hidden="true">
            <div ref={morphTiltRef} className={styles.morphTilt}>
              <div ref={morphImgWrapRef} className={styles.morphImgWrap}>
                {morphActive ? <AsciiSilhouette alt="" variant="morph" interactive /> : null}
              </div>
            </div>
          </div>
          <div ref={zoomGrainRef} className={`${styles.zoomGrain} grain`} aria-hidden="true" />
          <div ref={zoomScrimRef} className={styles.zoomScrim} aria-hidden="true" />

          <div id="ho-he-0" ref={heroTopRef} className={styles.heroTop}>
            <div ref={utilityRef} className={styles.utilityBar} data-hero-intro="">
              <div className={styles.utilityLeft}>
                <span ref={pulseDotRef} className={styles.pulseDot} aria-hidden="true" />
                <span className="mono">
                  {site.role} · {site.location}
                </span>
                {clock ? <span className="mono">JKT {clock}</span> : null}
                <span ref={crosshairRef} className={styles.crosshair} aria-hidden="true">
                  +
                </span>
              </div>

              <nav aria-label="Primary" className={styles.utilityNav}>
                <button type="button" onClick={() => scrollToTarget('#ho-wo')}>
                  <RollText>{`WORKS (${projectCount})`}</RollText>
                </button>
                <button type="button" onClick={() => scrollToTarget('#ho-st')}>
                  <RollText>STACK</RollText>
                </button>
                <button type="button" onClick={openAbout}>
                  <RollText>PROFILE</RollText>
                </button>
              </nav>

              <div className={`${styles.utilityRight} mono`}>©{site.year}</div>
            </div>

            <div className={styles.wordmarkBlock}>
              <h1 id="ho-he-0-ti" className="sr-only">
                {site.name}
              </h1>
              <div className={styles.wordRowOne} aria-hidden="true">
                <div ref={firstWordOuterRef} className={styles.wordOuter}>
                  <div ref={firstWordParallaxRef} className={styles.wordParallax}>
                    <span className={styles.giantWord}>
                      {firstChars.map((ch, idx) => (
                        <span key={idx} className={styles.charMask}>
                          <span
                            ref={(el) => {
                              firstCharRefs.current[idx] = el;
                            }}
                            className={styles.char}
                            data-hero-char=""
                            onPointerEnter={() => handleCharHover('first', idx)}
                          >
                            {ch}
                          </span>
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.wordRowTwo}>
                <div ref={tagOuterRef} className={styles.tagOuter}>
                  <div ref={tagParallaxRef} className={styles.tagParallax}>
                    <div
                      ref={tagInnerRef}
                      className={styles.vermilionTag}
                      onPointerEnter={handleTagHover}
                    >
                      <span className={styles.tagTitle}>{heroData.tagTitle}</span>
                      <span ref={tagStackRef} className={`${styles.tagStack} mono`}>
                        {heroData.tagStack}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.wordRowTwoRight} aria-hidden="true">
                  <div ref={secondWordOuterRef} className={styles.wordOuter}>
                    <div ref={secondWordParallaxRef} className={styles.wordParallax}>
                      <span className={styles.giantWord}>
                        {lastChars.map((ch, idx) => (
                          <span key={idx} className={styles.charMask}>
                            <span
                              ref={(el) => {
                                secondCharRefs.current[idx] = el;
                              }}
                              className={styles.char}
                              data-hero-char=""
                              onPointerEnter={() => handleCharHover('second', idx)}
                            >
                              {ch}
                            </span>
                          </span>
                        ))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div ref={lowerBandRef} className={styles.lowerBand}>
              <div ref={lowerRuleWrapRef} className={styles.lowerRuleWrap} aria-hidden="true">
                <span ref={lowerRuleFillRef} className={styles.lowerRuleFill} />
              </div>

              <div className={styles.manifestoCol} data-fade-out="">
                <p ref={manifestoRef} className={styles.manifesto}>
                  {heroData.manifesto}
                </p>
                <div className={styles.ctaRow} data-hero-intro="">
                  <Magnetic strength={0.3}>
                    <button
                      type="button"
                      className={styles.ctaPrimary}
                      data-cursor="EXPLORE"
                      onClick={() => scrollToTarget('#ho-wo')}
                    >
                      <RollText hoverColor="#08080A">EXPLORE INDEX</RollText>
                      <span aria-hidden="true">↓</span>
                    </button>
                  </Magnetic>
                  <Magnetic strength={0.3}>
                    <button
                      type="button"
                      className={styles.ctaSecondary}
                      data-cursor="PROFILE"
                      onClick={openAbout}
                    >
                      <RollText>PROFILE / CV</RollText>
                      <span aria-hidden="true">→</span>
                    </button>
                  </Magnetic>
                </div>
              </div>

              <div className={styles.spacerCol} aria-hidden="true" />

              <div className={styles.portraitSlot}>
                <div className={`${styles.portraitCaption} mono`} data-hero-intro="" data-fade-out="">
                  <span>01 / JKT</span>
                  <span>{site.timezone}</span>
                </div>
                <div
                  ref={anchorRef}
                  className={styles.portraitAnchor}
                  data-cursor="INTERACT"
                  onPointerMove={handlePortraitMove}
                  onPointerLeave={handlePortraitLeave}
                >
                  <span className={`${styles.cornerTick} ${styles.tickTL}`} aria-hidden="true" />
                  <span className={`${styles.cornerTick} ${styles.tickBR}`} aria-hidden="true" />
                  <div
                    className={styles.portraitFallbackImg}
                    {...(morphActive
                      ? {
                          role: 'img',
                          'aria-label': 'Anonymous interactive ASCII silhouette representing Farhan Alwahid',
                        }
                      : {})}
                  >
                    {!morphActive ? (
                      <AsciiSilhouette
                        alt="Anonymous interactive ASCII silhouette representing Farhan Alwahid"
                        variant="hero"
                        interactive
                      />
                    ) : null}
                  </div>
                </div>
              </div>

              <div className={styles.metaCol} data-hero-intro="" data-fade-out="">
                <div className={styles.metaRowItem}>
                  <span className={`${styles.metaKey} mono`}>NOW AT</span>
                  <a
                    href={site.currentCompany.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rule-link"
                  >
                    <RollText>{site.currentCompany.label}</RollText>
                  </a>
                </div>
                <div className={styles.metaRowItem}>
                  <span className={`${styles.metaKey} mono`}>CORE STACK</span>
                  <span>REACT · GO · SQL</span>
                </div>
                <div className={styles.metaRowItem}>
                  <span className={`${styles.metaKey} mono`}>ARCHIVE</span>
                  <span>{projectCount} SELECTED WORKS</span>
                </div>
              </div>
            </div>
          </div>

          <div id="ho-he-1" ref={panelWrapRef} className={styles.panelWrap}>
            {ledgerContent(true)}
          </div>
        </div>
      </div>

      <div className={`${styles.staticLedger} grain`}>
        <div className={styles.staticLedgerImg} aria-hidden="true">
          {!morphActive ? <AsciiSilhouette alt="" variant="morph" interactive={false} /> : null}
        </div>
        <div className={styles.staticLedgerScrim} aria-hidden="true" />
        <div className={styles.staticLedgerInner}>{ledgerContent(false)}</div>
      </div>
    </section>
  );
}

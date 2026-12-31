'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import { EASE_EDITORIAL, ScrollTrigger, gsap } from '@/lib/gsap';
import { AboutDrawer } from './AboutDrawer';
import { CustomCursor } from './CustomCursor';
import { Monogram } from '@/components/ui/Monogram';
import { Preloader } from './Preloader';
import styles from './PortfolioProvider.module.css';

export type ScrollSnapshot = {
  scroll: number;
  velocity: number;
  direction: number;
};

type ScrollListener = (snapshot: ScrollSnapshot) => void;

type PortfolioContextValue = {
  isAboutOpen: boolean;
  openAbout: () => void;
  closeAbout: () => void;
  scrollToTarget: (target: string | number) => void;
  navigateTo: (href: string, label?: string) => void;
  subscribeScroll: (listener: ScrollListener) => () => void;
  hasLoaded: boolean;
  revealReady: boolean;
  transitionVersion: number;
  reducedMotion: boolean;
};

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const lenisRef = useRef<Lenis | null>(null);
  const scrollListenersRef = useRef<Set<ScrollListener>>(new Set());
  const curtainRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const cueLabelRef = useRef<HTMLSpanElement>(null);
  const curtainPhaseRef = useRef<'idle' | 'covering' | 'covered' | 'revealing'>('idle');
  const pendingHashRef = useRef<string | null>(null);
  const safetyTimerRef = useRef<number>(0);

  const [hasLoaded, setHasLoaded] = useState(false);
  const [revealReady, setRevealReady] = useState(false);
  const [transitionVersion, setTransitionVersion] = useState(0);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [curtainLabel, setCurtainLabel] = useState<string>('');
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const pushedAboutRef = useRef(false);

  const revealPage = useCallback(() => {
    setHasLoaded(true);
    setRevealReady(true);
    lenisRef.current?.start();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full';
    if (reducedMotion) revealPage();
  }, [reducedMotion, revealPage]);

  useEffect(() => {
    try {
      window.localStorage.removeItem('fa-motion');
    } catch {
      // ignore storage errors
    }
  }, []);

  const subscribeScroll = useCallback((listener: ScrollListener) => {
    scrollListenersRef.current.add(listener);
    return () => {
      scrollListenersRef.current.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      let lastY = window.scrollY;
      const onNativeScroll = () => {
        const y = window.scrollY;
        const velocity = y - lastY;
        const direction = velocity === 0 ? 0 : velocity > 0 ? 1 : -1;
        lastY = y;
        scrollListenersRef.current.forEach((fn) => fn({ scroll: y, velocity, direction }));
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      lerp: 0.075,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.15,
      smoothWheel: true,
      anchors: false,
    });
    lenisRef.current = lenis;

    const onScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      const snapshot: ScrollSnapshot = {
        scroll: instance.scroll,
        velocity: instance.velocity,
        direction: instance.direction,
      };
      scrollListenersRef.current.forEach((fn) => fn(snapshot));
    };
    lenis.on('scroll', onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (!revealReady || isAboutOpen || curtainPhaseRef.current !== 'idle') {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [revealReady, isAboutOpen]);

  useEffect(() => {
    if (pathname === '/about') {
      setIsAboutOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === '/about') {
        setIsAboutOpen(true);
      } else {
        pushedAboutRef.current = false;
        setIsAboutOpen(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const revealCurtain = useCallback(() => {
    const curtain = curtainRef.current;
    const cue = cueRef.current;
    window.clearTimeout(safetyTimerRef.current);

    if (!curtain || !cue) {
      curtainPhaseRef.current = 'idle';
      if (!isAboutOpen) lenisRef.current?.start();
      return;
    }

    curtainPhaseRef.current = 'revealing';

    const finishJump = () => {
      const hash = pendingHashRef.current;
      pendingHashRef.current = null;
      const lenis = lenisRef.current;

      if (hash) {
        const target = document.querySelector<HTMLElement>(hash);
        if (target) {
          if (lenis) {
            lenis.resize();
            lenis.scrollTo(target, { immediate: true, force: true });
          } else {
            target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
          }
        }
      } else if (lenis) {
        lenis.resize();
        lenis.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }

      ScrollTrigger.refresh();
      setTransitionVersion((v) => v + 1);

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(curtain, {
            visibility: 'hidden',
            pointerEvents: 'none',
            clipPath: 'inset(100% 0% 0% 0%)',
          });
          curtainPhaseRef.current = 'idle';
          if (!isAboutOpen) lenisRef.current?.start();
        },
      });

      tl.to(cue, { opacity: 0, y: -22, duration: 0.24, ease: 'power2.in' }, 0);
      tl.to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.64, ease: EASE_EDITORIAL }, 0.08);
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(finishJump);
    });
  }, [isAboutOpen]);

  useEffect(() => {
    if (curtainPhaseRef.current === 'covered') {
      revealCurtain();
      return;
    }
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    return () => window.clearTimeout(id);
  }, [pathname, revealCurtain]);

  const scrollToTarget = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    if (typeof target === 'number') {
      if (lenis) lenis.scrollTo(target, { duration: 1.35 });
      else window.scrollTo({ top: target });
      return;
    }
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(el, { duration: 1.35 });
    } else {
      el.scrollIntoView({ block: 'start' });
    }
  }, []);

  const navigateTo = useCallback(
    (href: string, label?: string) => {
      const [rawPath, rawHash] = href.split('#');
      const targetPath = rawPath || '/';

      if (targetPath === pathname) {
        if (rawHash) scrollToTarget(`#${rawHash}`);
        else scrollToTarget(0);
        return;
      }

      if (reducedMotion || !curtainRef.current || !cueRef.current) {
        pendingHashRef.current = rawHash ? `#${rawHash}` : null;
        router.push(href);
        return;
      }

      if (curtainPhaseRef.current !== 'idle') return;

      curtainPhaseRef.current = 'covering';
      pendingHashRef.current = rawHash ? `#${rawHash}` : null;
      const targetLabel = label ?? '';
      setCurtainLabel(targetLabel);
      lenisRef.current?.stop();

      const curtain = curtainRef.current;
      const cue = cueRef.current;
      const labelEl = cueLabelRef.current;

      gsap.killTweensOf([curtain, cue, labelEl].filter(Boolean));
      gsap.set(curtain, {
        visibility: 'visible',
        pointerEvents: 'auto',
        clipPath: 'inset(100% 0% 0% 0%)',
      });
      gsap.set(cue, { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        onComplete: () => {
          curtainPhaseRef.current = 'covered';
          router.push(targetPath, { scroll: false });
          window.clearTimeout(safetyTimerRef.current);
          safetyTimerRef.current = window.setTimeout(() => {
            if (curtainPhaseRef.current === 'covered') revealCurtain();
          }, 1400);
        },
      });

      tl.to(curtain, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: EASE_EDITORIAL }, 0);
      tl.to(cue, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.14);
      if (targetLabel && labelEl) {
        tl.to(
          labelEl,
          {
            duration: 0.44,
            scrambleText: {
              text: targetLabel,
              chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·',
              speed: 0.65,
            },
          },
          0.14,
        );
      }
    },
    [pathname, reducedMotion, revealCurtain, router, scrollToTarget],
  );

  const openAbout = useCallback(() => {
    setIsAboutOpen(true);
    if (window.location.pathname !== '/about') {
      window.history.pushState({ aboutDrawer: true }, '', '/about');
      pushedAboutRef.current = true;
    }
  }, []);

  const closeAbout = useCallback(() => {
    setIsAboutOpen(false);
    if (window.location.pathname === '/about') {
      if (pushedAboutRef.current) {
        pushedAboutRef.current = false;
        window.history.back();
      } else {
        window.history.replaceState(null, '', '/');
        if (pathname === '/about') router.replace('/', { scroll: false });
      }
    }
  }, [pathname, router]);

  const handleRevealStart = useCallback(() => {
    setRevealReady(true);
    setTransitionVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(safetyTimerRef.current);
    };
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        isAboutOpen,
        openAbout,
        closeAbout,
        scrollToTarget,
        navigateTo,
        subscribeScroll,
        hasLoaded,
        revealReady,
        transitionVersion,
        reducedMotion,
      }}
    >
      {children}
      <AboutDrawer open={isAboutOpen} onRequestClose={closeAbout} />
      <div ref={curtainRef} id="route-curtain" className={styles.curtain} aria-hidden="true">
        <span className={styles.topLine} />
        <div ref={cueRef} className={styles.cue}>
          {curtainLabel ? (
            <span ref={cueLabelRef} className={styles.label}>
              {curtainLabel}
            </span>
          ) : (
            <Monogram className={styles.mark} />
          )}
        </div>
      </div>
      <CustomCursor />
      {!hasLoaded ? (
        <Preloader onRevealStart={handleRevealStart} onDone={revealPage} />
      ) : null}
    </PortfolioContext.Provider>
  );
}

'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { EASE_EDITORIAL, EASE_EXPO_OUT, gsap } from '@/lib/gsap';
import { aboutData, site } from '@/data/site';
import { CopyEmailButton } from '@/components/ui/CopyEmailButton';
import { AsciiSilhouette } from '@/components/effects/AsciiSilhouette';
import { Monogram } from '@/components/ui/Monogram';
import { usePortfolio } from './PortfolioProvider';
import styles from './AboutDrawer.module.css';

let cachedDisplaySupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (cachedDisplaySupport !== undefined) return cachedDisplaySupport;
  if (typeof window === 'undefined' || !window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  cachedDisplaySupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return cachedDisplaySupport;
}

function supportsTopLayerExit(): boolean {
  return typeof window !== 'undefined' && Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

type AboutDrawerProps = {
  open: boolean;
  onRequestClose: () => void;
};

export function AboutDrawer({ open, onRequestClose }: AboutDrawerProps) {
  const { reducedMotion } = usePortfolio();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);

  const animatedClose = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || !dialog.open || closingRef.current) return;
    closingRef.current = true;

    if (!reducedMotion && !supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => window.setTimeout(resolve, 1000)),
        ]);
      }
      dialog.removeAttribute('data-closing');
    }

    closingRef.current = false;
    if (dialog.open) dialog.close();
  }, [reducedMotion]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      dialog.removeAttribute('data-closing');
      closingRef.current = false;
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;

      if (!reducedMotion) {
        const blocks = dialog.querySelectorAll('[data-ab-reveal]');
        const eyebrow = dialog.querySelector('[data-ab-eyebrow]');
        const portrait = dialog.querySelector('[data-ab-portrait]');
        const portraitZoom = portrait?.querySelector('[data-ab-portrait-zoom]');
        gsap.killTweensOf([...blocks, eyebrow, portrait, portraitZoom].filter(Boolean));
        if (blocks.length > 0) {
          gsap.fromTo(
            blocks,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.62,
              stagger: 0.055,
              delay: 0.14,
              ease: EASE_EXPO_OUT,
              clearProps: 'transform,opacity',
            },
          );
        }
        if (eyebrow) {
          gsap.to(eyebrow, {
            duration: 0.72,
            delay: 0.2,
            scrambleText: {
              text: aboutData.eyebrow,
              chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/',
              speed: 0.55,
            },
          });
        }
        if (portrait) {
          gsap.fromTo(
            portrait,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.82,
              delay: 0.24,
              ease: EASE_EDITORIAL,
              clearProps: 'clip-path',
            },
          );
        }
        if (portraitZoom) {
          gsap.fromTo(
            portraitZoom,
            { scale: 1.18 },
            {
              scale: 1,
              duration: 1.05,
              delay: 0.24,
              ease: EASE_EXPO_OUT,
              clearProps: 'transform',
            },
          );
        }
      }
    } else if (dialog.open) {
      void animatedClose();
    }
  }, [open, animatedClose, reducedMotion]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      void animatedClose();
    };

    const handleClose = () => {
      closingRef.current = false;
      dialog.removeAttribute('data-closing');
      onRequestClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: globalThis.PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: globalThis.PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: globalThis.PointerEvent) => {
        if (pressedOutside && isOutside(e)) void animatedClose();
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, [animatedClose, onRequestClose]);

  const handlePortraitMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (!window.matchMedia('(hover: hover)').matches) return;
    const el = portraitRef.current;
    const emblem = emblemRef.current;
    if (!el || !emblem) return;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(emblem, {
      rotationY: nx * 28,
      rotationX: -ny * 22,
      x: nx * 14,
      y: ny * 10,
      transformPerspective: 520,
      duration: 0.3,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handlePortraitLeave = () => {
    const emblem = emblemRef.current;
    if (!emblem) return;
    gsap.to(emblem, {
      rotationX: 0,
      rotationY: 0,
      x: 0,
      y: 0,
      duration: 0.72,
      ease: 'elastic.out(1, 0.4)',
      overwrite: 'auto',
    });
  };

  const dialogAttrs = {
    closedby: 'any',
  } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      id="ab"
      aria-labelledby="ab-title"
      data-lenis-prevent=""
      {...dialogAttrs}
    >
      <div className={styles.sheet}>
        <div className={styles.topBar} data-ab-reveal="">
          <div className={styles.brandGroup}>
            <Monogram className={styles.logo} />
            <span className={`${styles.eyebrow} mono`} data-ab-eyebrow="">
              {aboutData.eyebrow}
            </span>
          </div>
          <button
            type="button"
            className={`${styles.closeBtn} mono`}
            onClick={() => void animatedClose()}
            aria-label="Close profile dialog"
          >
            CLOSE [×]
          </button>
        </div>

        <div className={styles.introBand} data-ab-reveal="">
          <h2 id="ab-title" className={styles.headline}>
            {aboutData.headline}
          </h2>
          <div className={styles.miniPortrait}>
            <AsciiSilhouette
              alt="Anonymous ASCII silhouette badge"
              variant="mini"
              interactive={false}
            />
          </div>
        </div>

        <section className={styles.row} aria-labelledby="ab-overview-label" data-ab-reveal="">
          <div id="ab-overview-label" className={`${styles.labelCell} mono`}>{aboutData.aboutLabel}</div>
          <div className={styles.contentCell}>
            {aboutData.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <div>
              <CopyEmailButton tone="on-chalk" />
            </div>
          </div>
        </section>

        <div
          ref={portraitRef}
          className={styles.heroPortrait}
          data-ab-portrait=""
          onPointerMove={handlePortraitMove}
          onPointerLeave={handlePortraitLeave}
        >
          <span className={`${styles.stamp} mono`}>JKT / ID · {site.timezone}</span>
          <div className={styles.portraitZoom} data-ab-portrait-zoom="">
            <AsciiSilhouette
              alt="Interactive ASCII anonymous silhouette"
              variant="drawer"
              interactive
            />
          </div>
          <div className={styles.emblemWrap} aria-hidden="true">
            <div ref={emblemRef} className={styles.emblemInner}>
              <Monogram variant="metallic" className={styles.emblem} />
            </div>
          </div>
        </div>

        <section className={styles.row} aria-labelledby="ab-exp-label" data-ab-reveal="">
          <div id="ab-exp-label" className={`${styles.labelCell} mono`}>{aboutData.experienceLabel}</div>
          <div className={styles.expList}>
            {aboutData.experience.map((item) => (
              <article key={item.company} className={styles.expItem}>
                <div className={styles.expHead}>
                  <h3>{item.company}</h3>
                  <span className={`${styles.expMeta} mono`}>{item.period}</span>
                </div>
                <div className={`${styles.expMeta} mono`}>{item.title}</div>
                <p className={styles.expDesc}>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.row} aria-labelledby="ab-stack-label" data-ab-reveal="">
          <div id="ab-stack-label" className={`${styles.labelCell} mono`}>{aboutData.stackLabel}</div>
          <div className={styles.stackList}>
            {aboutData.stack.map((group) => (
              <div key={group.label} className={styles.stackRow}>
                <span className={`${styles.stackKey} mono`}>{group.label}</span>
                <span>{group.items.join(' / ')}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.row} aria-labelledby="ab-contact-label" data-ab-reveal="">
          <div id="ab-contact-label" className={`${styles.labelCell} mono`}>{aboutData.contactLabel}</div>
          <div className={styles.contentCell}>
            <div className={styles.socialRow}>
              {site.socials.map((social, idx) => (
                <span key={social.label} className={styles.socialRow}>
                  {idx > 0 ? <span className={styles.sep}>/</span> : null}
                  <a href={social.href} target="_blank" rel="noopener noreferrer" className="rule-link">
                    {social.label}
                  </a>
                </span>
              ))}
            </div>
            <div>
              <CopyEmailButton tone="on-chalk" />
            </div>
          </div>
        </section>
      </div>
    </dialog>
  );
}

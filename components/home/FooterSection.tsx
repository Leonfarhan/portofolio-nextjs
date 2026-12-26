'use client';

import { useEffect, useRef } from 'react';
import { EASE_EXPO_OUT, SplitText, gsap } from '@/lib/gsap';
import { projects, site } from '@/data/site';
import { CopyEmailButton } from '@/components/ui/CopyEmailButton';
import { Magnetic } from '@/components/effects/Magnetic';
import { RollText } from '@/components/ui/RollText';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './FooterSection.module.css';

export function FooterSection() {
  const { openAbout, scrollToTarget, reducedMotion } = usePortfolio();
  const footerRef = useRef<HTMLElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const inviteRef = useRef<HTMLParagraphElement>(null);
  const wordmarkMaskRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const charInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const projectCount = String(projects.length).padStart(2, '0');
  const nameChars = site.name.split('');

  const handleCharHover = (idx: number) => {
    if (reducedMotion) return;
    const center = charInnerRefs.current[idx];
    if (center) {
      gsap.killTweensOf(center);
      gsap
        .timeline()
        .to(center, { y: -26, scaleY: 1.2, color: '#F3F1EC', duration: 0.14, ease: 'power2.out' })
        .to(center, { y: 0, scaleY: 1, color: '#08080A', duration: 0.68, ease: 'elastic.out(1, 0.36)' });
    }
    [idx - 1, idx + 1].forEach((nIdx) => {
      const neighbor = charInnerRefs.current[nIdx];
      if (!neighbor) return;
      gsap.killTweensOf(neighbor);
      gsap
        .timeline()
        .to(neighbor, { y: -12, scaleY: 1.08, color: '#24140A', duration: 0.16, ease: 'power2.out' })
        .to(neighbor, { y: 0, scaleY: 1, color: '#08080A', duration: 0.62, ease: 'elastic.out(1, 0.38)' });
    });
  };

  useEffect(() => {
    const footer = footerRef.current;
    const topBar = topBarRef.current;
    const invite = inviteRef.current;
    const wordmarkMask = wordmarkMaskRef.current;
    const wordmark = wordmarkRef.current;
    if (!footer || !topBar || !invite || !wordmarkMask || !wordmark) return;

    if (reducedMotion) {
      gsap.set(footer, { clearProps: 'clip-path' });
      gsap.set(topBar.children, { clearProps: 'transform,opacity' });
      gsap.set(wordmark.querySelectorAll('[data-footer-char]'), { clearProps: 'transform' });
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('all', () => {
      const inviteSplit = SplitText.create(invite, { type: 'words', mask: 'words', aria: 'none' });
      const chars = wordmark.querySelectorAll('[data-footer-char]');

      // Portal clip-path reveal (no layout shift, never clips max scroll!)
      gsap.fromTo(
        footer,
        { clipPath: 'inset(10% 3% 0% 3%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top 95%',
            end: 'top 42%',
            scrub: 0.55,
          },
        },
      );

      gsap.fromTo(
        topBar.children,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.08,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: footer,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      gsap.fromTo(
        inviteSplit.words,
        { yPercent: 120, rotationX: -48, transformPerspective: 700 },
        {
          yPercent: 0,
          rotationX: 0,
          duration: 0.78,
          stagger: 0.04,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: invite,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Guaranteed flush & upright settle at 100% scroll!
      gsap.fromTo(
        chars,
        { yPercent: 125, rotation: 7 },
        {
          yPercent: 0,
          rotation: 0,
          duration: 0.82,
          stagger: 0.03,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: wordmarkMask,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      return () => inviteSplit.revert();
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <footer id="ho-fo" ref={footerRef} className={`${styles.footer} grain`}>
      <div id="ho-fo-me" ref={topBarRef} className={styles.topBar}>
        <div className={styles.col}>
          <span className={`${styles.colLabel} mono`}>NAVIGATION</span>
          <div className={styles.inlineLinks}>
            <Magnetic strength={0.22}>
              <button type="button" onClick={() => scrollToTarget(0)}>
                <RollText hoverColor="#08080A">HOME</RollText>
              </button>
            </Magnetic>
            <Magnetic strength={0.22}>
              <button type="button" onClick={() => scrollToTarget('#ho-wo')}>
                <RollText hoverColor="#08080A">{`WORKS (${projectCount})`}</RollText>
              </button>
            </Magnetic>
            <Magnetic strength={0.22}>
              <button type="button" onClick={() => scrollToTarget('#ho-st')}>
                <RollText hoverColor="#08080A">STACK</RollText>
              </button>
            </Magnetic>
            <Magnetic strength={0.22}>
              <button type="button" onClick={openAbout}>
                <RollText hoverColor="#08080A">PROFILE</RollText>
              </button>
            </Magnetic>
          </div>
        </div>

        <div className={styles.col}>
          <span className={`${styles.colLabel} mono`}>NETWORK</span>
          <div className={styles.inlineLinks}>
            {site.socials.map((social) => (
              <Magnetic key={social.label} strength={0.22}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rule-link"
                >
                  <RollText hoverColor="#08080A">{social.label}</RollText>
                </a>
              </Magnetic>
            ))}
            <Magnetic strength={0.22}>
              <a
                href={site.currentCompany.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rule-link"
              >
                <RollText hoverColor="#08080A">{site.currentCompany.label}</RollText>
              </a>
            </Magnetic>
          </div>
        </div>

        <div className={`${styles.col} ${styles.colRight}`}>
          <span className={`${styles.colLabel} mono`}>DIRECT CONTACT</span>
          <Magnetic strength={0.22}>
            <CopyEmailButton tone="on-vermilion" />
          </Magnetic>
          <span className="mono">
            {site.location} · {site.timezone}
          </span>
        </div>
      </div>

      <p ref={inviteRef} className={styles.invite}>
        OPEN TO SOFTWARE ENGINEERING ROLES &amp; SELECT PRODUCT BUILDS.
      </p>

      <div className={`${styles.bottomMeta} mono`}>
        <span>
          ©{site.year} {site.name}
        </span>
        <Magnetic strength={0.3}>
          <button type="button" onClick={() => scrollToTarget(0)} data-cursor="TOP ↑">
            <RollText hoverColor="#08080A">BACK TO TOP ↑</RollText>
          </button>
        </Magnetic>
      </div>

      <div id="ho-fo-lgw" ref={wordmarkMaskRef} className={styles.wordmarkMask} aria-hidden="true">
        <span ref={wordmarkRef} className={styles.wordmark}>
          {nameChars.map((ch, idx) => (
            <span key={idx} className={styles.wordmarkChar} data-footer-char="">
              <span
                ref={(el) => {
                  charInnerRefs.current[idx] = el;
                }}
                className={styles.wordmarkCharInner}
                onPointerEnter={() => handleCharHover(idx)}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            </span>
          ))}
        </span>
      </div>
    </footer>
  );
}

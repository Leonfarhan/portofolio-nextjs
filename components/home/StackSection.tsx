'use client';

import { useEffect, useRef } from 'react';
import { EASE_EXPO_OUT, SplitText, gsap } from '@/lib/gsap';
import { aboutData } from '@/data/site';
import { SilkBackground } from '@/components/effects/SilkBackground';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './StackSection.module.css';

export function StackSection() {
  const { reducedMotion } = usePortfolio();
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const eyebrowRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const eyebrow = eyebrowRef.current;
    if (!section || !heading || !eyebrow) return;

    if (reducedMotion) {
      gsap.set(eyebrow, { clearProps: 'transform,opacity' });
      gsap.set(section.querySelectorAll('[data-stack-card]'), { clearProps: 'transform,opacity' });
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('all', () => {
      const split = SplitText.create(heading, { type: 'words,chars', mask: 'chars', aria: 'auto' });
      const cards = section.querySelectorAll<HTMLElement>('[data-stack-card]');

      gsap.fromTo(
        eyebrow,
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.56,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      gsap.fromTo(
        split.chars,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.016,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: section,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      gsap.fromTo(
        cards,
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      return () => split.revert();
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section id="ho-st" ref={sectionRef} className={styles.section} aria-labelledby="ho-st-title">
      <SilkBackground variant="stack" className={styles.silkBg} />
      <div className={styles.header}>
        <span ref={eyebrowRef} className={`${styles.eyebrow} mono`}>
          [ 03 / ARCHITECTURE &amp; STACK ]
        </span>
        <h2 id="ho-st-title" ref={headingRef} className={styles.heading}>
          FOUR LAYERS. ONE ENGINEER.
        </h2>
      </div>

      <div className={styles.grid}>
        {aboutData.stack.map((group) => (
          <article key={group.label} className={styles.card} data-stack-card="">
            <span className={`${styles.num} mono`}>{group.number}</span>
            <h3 className={styles.title}>{group.label}</h3>
            <p className={`${styles.summary} mono`}>{group.summary}</p>
            <ul className={styles.items}>
              {group.items.map((item) => (
                <li key={item} className={styles.item}>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

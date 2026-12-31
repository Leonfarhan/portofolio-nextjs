'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { EASE_EDITORIAL, EASE_EXPO_OUT, Flip, ScrollTrigger, SplitText, gsap } from '@/lib/gsap';
import { projectCategories, projects, type ProjectCategory } from '@/data/site';
import { CodePoster } from '@/components/ui/CodePoster';
import { TransitionLink } from '@/components/ui/TransitionLink';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './WorkIndex.module.css';

export function WorkIndex() {
  const { reducedMotion } = usePortfolio();
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevSlugRef = useRef<string | null>(null);
  const zCounterRef = useRef(2);
  const flipStateRef = useRef<ReturnType<typeof Flip.getState> | null>(null);

  const visibleProjects = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)),
    [filter],
  );

  const handleFilterClick = (nextFilter: 'all' | ProjectCategory) => {
    if (nextFilter === filter) return;
    if (!reducedMotion && sectionRef.current) {
      flipStateRef.current = Flip.getState(
        sectionRef.current.querySelectorAll('[data-flip-id="work-filter-pill"], [data-work-row]'),
      );
    }
    setActiveIndex(0);
    setHoverIndex(null);
    setFilter(nextFilter);
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;

    Flip.from(state, {
      duration: 0.52,
      ease: EASE_EDITORIAL,
      stagger: 0.025,
      nested: true,
      absoluteOnLeave: false,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: EASE_EXPO_OUT,
            clearProps: 'transform,opacity',
          },
        ),
      onLeave: (elements) =>
        gsap.to(elements, { opacity: 0, y: -10, duration: 0.2, ease: 'power2.in' }),
      onComplete: () => {
        ScrollTrigger.refresh();
      },
    });
  }, [filter]);

  const safeIdx = Math.min(visibleProjects.length - 1, hoverIndex ?? activeIndex);
  const activeProject = visibleProjects[safeIdx] ?? visibleProjects[0];

  // Scroll-Spy auto-switch monitor as user scrolls rows
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const triggers: ScrollTrigger[] = [];
      visibleProjects.forEach((_, idx) => {
        const row = rowRefs.current[idx];
        if (!row) return;
        triggers.push(
          ScrollTrigger.create({
            trigger: row,
            start: 'top 56%',
            end: 'bottom 44%',
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          }),
        );
      });
      return () => triggers.forEach((t) => t.kill());
    });

    return () => mm.revert();
  }, [visibleProjects]);

  // Monitor shutter wipe + subtle zoom settle + gentle chips fade
  useEffect(() => {
    if (!activeProject) return;
    const prevSlug = prevSlugRef.current;
    if (prevSlug === activeProject.slug) return;

    const prevPos = projects.findIndex((p) => p.slug === prevSlug);
    const nextPos = projects.findIndex((p) => p.slug === activeProject.slug);
    prevSlugRef.current = activeProject.slug;

    const nextLayer = layerRefs.current[nextPos];
    const nextInner = innerRefs.current[nextPos];
    const prevLayer = prevPos >= 0 ? layerRefs.current[prevPos] : null;
    if (!nextLayer || !nextInner) return;

    if (reducedMotion || prevSlug === null) {
      layerRefs.current.forEach((layer, idx) => {
        if (!layer) return;
        layer.style.visibility = idx === nextPos ? 'visible' : 'hidden';
        layer.style.zIndex = idx === nextPos ? '2' : '0';
      });
      return;
    }

    const movingDown = nextPos >= prevPos;
    const nextZ = ++zCounterRef.current;
    gsap.killTweensOf([nextLayer, nextInner]);
    gsap.set(nextLayer, {
      visibility: 'visible',
      zIndex: nextZ,
      clipPath: movingDown ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
    });
    gsap.fromTo(
      nextLayer,
      { clipPath: movingDown ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.48, ease: EASE_EDITORIAL },
    );
    gsap.fromTo(nextInner, { scale: 1.08 }, { scale: 1, duration: 0.56, ease: EASE_EXPO_OUT });

    if (chipsRef.current) {
      const chips = chipsRef.current.children;
      gsap.fromTo(
        chips,
        { y: 6, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.28, stagger: 0.025, ease: 'power2.out', overwrite: 'auto' },
      );
    }

    if (prevLayer && prevPos !== nextPos) {
      gsap.delayedCall(0.52, () => {
        if (prevSlugRef.current !== prevSlug) gsap.set(prevLayer, { visibility: 'hidden' });
      });
    }
  }, [activeProject, reducedMotion]);

  // Clean vertical heading reveal
  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    if (!section || !heading || reducedMotion) return;

    const mm = gsap.matchMedia();
    mm.add('all', () => {
      const split = SplitText.create(heading, { type: 'words,chars', mask: 'chars', aria: 'auto' });

      gsap.fromTo(
        split.chars,
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.018,
          ease: EASE_EXPO_OUT,
          scrollTrigger: {
            trigger: section,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      return () => split.revert();
    });

    return () => mm.revert();
  }, [reducedMotion]);

  // Clean per-row reveal (hairline draw + gentle rise)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reducedMotion) {
      rowRefs.current.slice(0, visibleProjects.length).forEach((row) => {
        if (!row) return;
        const rule = row.querySelector('[data-work-rule]');
        const main = row.querySelector('[data-work-main]');
        if (rule) gsap.set(rule, { clearProps: 'transform' });
        if (main) gsap.set(main, { clearProps: 'transform,opacity' });
      });
      return;
    }

    const mm = gsap.matchMedia();
    mm.add('all', () => {
      const rows = rowRefs.current.slice(0, visibleProjects.length);
      rows.forEach((row) => {
        if (!row) return;
        const rule = row.querySelector('[data-work-rule]');
        const main = row.querySelector('[data-work-main]');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        });
        if (rule) {
          tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.56, ease: 'power3.out' }, 0);
        }
        if (main) {
          tl.fromTo(
            main,
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.54, ease: EASE_EXPO_OUT },
            0.03,
          );
        }
      });
    });

    return () => mm.revert();
  }, [visibleProjects, reducedMotion]);

  return (
    <section id="ho-wo" ref={sectionRef} className={styles.work} aria-labelledby="ho-wo-title">
      <div className={styles.header}>
        <div className={styles.headingGroup}>
          <h2 id="ho-wo-title" ref={headingRef} className={styles.heading}>
            SELECTED WORKS
          </h2>
          <span className={`${styles.count} mono`}>
            ( {String(visibleProjects.length).padStart(2, '0')} )
          </span>
        </div>

        <div className={styles.filters} role="group" aria-label="Filter projects by category">
          {projectCategories.map((cat) => {
            const isActive = filter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                className={isActive ? `${styles.filterBtn} ${styles.filterActive} mono` : `${styles.filterBtn} mono`}
                onClick={() => handleFilterClick(cat.id)}
              >
                {isActive ? (
                  <span
                    className={styles.filterPill}
                    data-flip-id="work-filter-pill"
                    aria-hidden="true"
                  />
                ) : null}
                <span className={styles.filterContent}>
                  {isActive ? <span className={styles.filterDot} aria-hidden="true" /> : null}
                  <span>{cat.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.split}>
        <aside id="ho-wo-im" className={styles.stageCol} aria-label="Active project preview">
          <div className={styles.monitor}>
            <div className={`${styles.monitorBar} mono`}>
              <span>
                {activeProject?.number} / {String(projects.length).padStart(2, '0')}
              </span>
              <span>{activeProject?.title}</span>
            </div>
            <div className={styles.viewport}>
              {projects.map((project, idx) => (
                <div
                  key={project.slug}
                  ref={(el) => {
                    layerRefs.current[idx] = el;
                  }}
                  className={
                    idx === 0
                      ? `${styles.previewLayer} ${styles.previewLayerActiveStatic}`
                      : styles.previewLayer
                  }
                >
                  <div
                    ref={(el) => {
                      innerRefs.current[idx] = el;
                    }}
                    className={styles.previewInner}
                  >
                    {project.preview.kind === 'image' ? (
                      <Image
                        src={project.preview.src}
                        alt={project.preview.alt}
                        width={project.preview.width}
                        height={project.preview.height}
                        sizes="(max-width: 899px) 100vw, 42vw"
                        fetchPriority={idx === 0 ? undefined : 'low'}
                        className={styles.previewImg}
                      />
                    ) : (
                      <CodePoster
                        title={project.preview.title}
                        code={project.preview.code}
                        tag={`CASE ${project.number}`}
                        compact
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {activeProject ? (
            <div className={styles.stageMeta}>
              <p className={styles.stageTagline}>{activeProject.tagline}</p>
              <div ref={chipsRef} className={styles.stageChips}>
                {activeProject.stack.slice(0, 5).map((item) => (
                  <span key={item} className={`${styles.chip} mono`}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </aside>

        <ul className={styles.list}>
          {visibleProjects.map((project, idx) => {
            const isActive = idx === safeIdx;
            return (
              <li
                key={project.slug}
                data-work-row=""
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
              >
                <TransitionLink
                  href={`/work/${project.slug}`}
                  transitionLabel={`${project.number} · ${project.title}`}
                  data-cursor="OPEN CASE"
                  className={isActive ? `${styles.rowLink} ${styles.rowActive}` : styles.rowLink}
                  onPointerEnter={() => setHoverIndex(idx)}
                  onFocus={() => setHoverIndex(idx)}
                  onPointerLeave={() => setHoverIndex(null)}
                  onBlur={() => setHoverIndex(null)}
                >
                  <span className={styles.rowCurtain} aria-hidden="true" />
                  <span className={styles.rowAccent} aria-hidden="true" />
                  <span className={styles.rule} data-work-rule="" aria-hidden="true" />
                  <span className={`${styles.rowNum} mono`}>{project.number}</span>

                  <div className={styles.rowMain} data-work-main="">
                    <span className={styles.rowTitle}>{project.title}</span>
                    <span className={`${styles.rowMeta} mono`}>
                      {project.withCredit} · {project.year}
                    </span>
                  </div>

                  <span className={styles.rowBadge} aria-hidden="true">
                    ↗
                  </span>

                  <div className={styles.mobileThumb} aria-hidden="true">
                    {project.preview.kind === 'image' ? (
                      <Image
                        src={project.preview.src}
                        alt=""
                        width={project.preview.width}
                        height={project.preview.height}
                        sizes="100vw"
                      />
                    ) : (
                      <CodePoster
                        title={project.preview.title}
                        code={project.preview.code}
                        tag={`CASE ${project.number}`}
                        compact
                      />
                    )}
                  </div>
                  <span className={`${styles.mobileCta} mono`}>OPEN CASE →</span>
                </TransitionLink>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

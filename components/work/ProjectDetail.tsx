'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';
import { EASE_EDITORIAL, EASE_EXPO_OUT, SplitText, gsap } from '@/lib/gsap';
import { projects, type GalleryItem, type Project } from '@/data/site';
import { CodePoster } from '@/components/ui/CodePoster';
import { RollText } from '@/components/ui/RollText';
import { SilkBackground } from '@/components/effects/SilkBackground';
import { TransitionLink } from '@/components/ui/TransitionLink';
import { usePortfolio } from '@/components/layout/PortfolioProvider';
import styles from './ProjectDetail.module.css';

type ProjectDetailProps = {
  project: Project;
  next: Project;
};

function isPortrait(item: GalleryItem) {
  return item.kind === 'image' && item.height > item.width;
}

function renderMediaItem(item: GalleryItem, project: Project, isPair: boolean, isLcp: boolean) {
  if (item.kind === 'image') {
    return (
      <figure>
        <div className={styles.mediaScale} data-gallery-scale="">
          <Image
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            sizes={isPair ? '(max-width: 900px) 88vw, 40vw' : '(max-width: 900px) 88vw, 60vw'}
            priority={isLcp}
            className={styles.mediaImg}
          />
        </div>
        {item.caption ? <figcaption className={`${styles.caption} mono`}>{item.caption}</figcaption> : null}
      </figure>
    );
  }
  return (
    <div>
      <div className={isPair ? styles.pairCodeBox : styles.codeBox} data-gallery-scale="">
        <CodePoster title={item.title} code={item.code} tag={`CASE ${project.number}`} alt={item.alt} />
      </div>
      {item.caption ? <p className={`${styles.caption} mono`}>{item.caption}</p> : null}
    </div>
  );
}

export function ProjectDetail({ project, next }: ProjectDetailProps) {
  const { revealReady, transitionVersion, subscribeScroll, reducedMotion } = usePortfolio();
  const pageRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const [slideIndex, setSlideIndex] = useState(1);

  const flatSlidesCount = project.gallery.reduce(
    (acc, row) => acc + (row.layout === 'pair' ? 2 : 1),
    0,
  );
  const totalCount = String(projects.length).padStart(2, '0');

  useEffect(() => {
    const line = progressRef.current;
    if (!line) return;
    const setScaleX = gsap.quickSetter(line, 'scaleX');
    const update = (scrollY: number) => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScaleX(Math.min(1, Math.max(0, scrollY / max)));
    };
    update(window.scrollY);
    const unsub = subscribeScroll(({ scroll }) => update(scroll));
    return () => unsub();
  }, [subscribeScroll, project.slug]);

  const handleFrameMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const frame = event.currentTarget;
    const rect = frame.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    gsap.to(frame, {
      rotationY: nx * 6,
      rotationX: -ny * 5,
      transformPerspective: 950,
      duration: 0.3,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handleFrameLeave = (event: PointerEvent<HTMLDivElement>) => {
    gsap.to(event.currentTarget, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.68,
      ease: 'elastic.out(1, 0.44)',
      overwrite: 'auto',
    });
  };

  useEffect(() => {
    const page = pageRef.current;
    const header = headerRef.current;
    if (!page || !header) return;

    const update = () => {
      page.style.setProperty('--pr-he-h', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    };
    update();

    const ro = new ResizeObserver(update);
    ro.observe(header);
    window.addEventListener('resize', update);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (reducedMotion || !revealReady) return;

    const ctx = gsap.context(() => {
      const titleEl = page.querySelector<HTMLElement>('[data-pr-title]');
      const rule = page.querySelector('[data-pr-rule]');
      const metas = page.querySelectorAll('[data-pr-meta]');
      const infoBlocks = page.querySelectorAll('[data-pr-info]');
      const frames = page.querySelectorAll<HTMLElement>('[data-gallery-frame]');

      const titleSplit = titleEl
        ? SplitText.create(titleEl, { type: 'words,chars', mask: 'chars', aria: 'auto' })
        : null;

      const intro = gsap.timeline();
      if (titleSplit && titleSplit.chars.length > 0) {
        intro.fromTo(
          titleSplit.chars,
          { yPercent: 115, rotation: 2.5 },
          {
            yPercent: 0,
            rotation: 0,
            duration: 0.88,
            stagger: 0.022,
            ease: EASE_EXPO_OUT,
            clearProps: 'transform',
          },
          0,
        );
      }
      if (rule) {
        intro.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.86, ease: EASE_EDITORIAL, clearProps: 'transform' },
          0.1,
        );
      }
      if (metas.length > 0) {
        intro.fromTo(
          metas,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.52, stagger: 0.04, ease: EASE_EXPO_OUT, clearProps: 'transform,opacity' },
          0.12,
        );
      }
      if (infoBlocks.length > 0) {
        intro.fromTo(
          infoBlocks,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, ease: EASE_EXPO_OUT, clearProps: 'transform,opacity' },
          0.22,
        );
      }

      const isDesktop = window.matchMedia('(min-width: 901px)').matches;

      frames.forEach((frame, idx) => {
        const scales = frame.querySelectorAll('[data-gallery-scale]');
        const imgs = frame.querySelectorAll('img');
        if (idx === 0) {
          intro.fromTo(
            frame,
            { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0 },
            { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.82, ease: EASE_EDITORIAL, clearProps: 'clip-path,opacity' },
            0.2,
          );
          if (scales.length > 0) {
            intro.fromTo(scales, { scale: 1.06 }, { scale: 1, duration: 0.88, ease: EASE_EXPO_OUT, clearProps: 'transform' }, 0.2);
          }
        } else {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: frame, start: 'top 92%', toggleActions: 'play none none reverse' },
          });
          tl.fromTo(
            frame,
            { clipPath: 'inset(10% 0% 0% 0%)', opacity: 0 },
            { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 0.78, ease: EASE_EDITORIAL, clearProps: 'clip-path,opacity' },
            0,
          );
          if (scales.length > 0) {
            tl.fromTo(scales, { scale: 1.05 }, { scale: 1, duration: 0.82, ease: EASE_EXPO_OUT, clearProps: 'transform' }, 0);
          }
        }

        if (isDesktop && imgs.length > 0) {
          imgs.forEach((img) => {
            gsap.fromTo(
              img,
              { yPercent: -5, scale: 1.08 },
              {
                yPercent: 5,
                scale: 1.08,
                ease: 'none',
                scrollTrigger: {
                  trigger: frame,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            );
          });
        }
      });

      return () => {
        titleSplit?.revert();
      };
    }, page);

    return () => ctx.revert();
  }, [project.slug, revealReady, transitionVersion, reducedMotion]);

  const handleGalleryScroll = () => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const slideWidth = window.innerWidth * 0.88 + 10;
    const idx = Math.min(flatSlidesCount, Math.max(1, Math.round(gallery.scrollLeft / slideWidth) + 1));
    setSlideIndex(idx);
  };

  return (
    <article id="pr" ref={pageRef} className={styles.page} aria-labelledby="pr-title">
      <SilkBackground variant="case" className={styles.silkBg} />
      <span ref={progressRef} className={styles.scrollProgress} aria-hidden="true" />
      <header id="pr-he" ref={headerRef} className={styles.header}>
        <div className={`${styles.utilityBar} mono`}>
          <div className={styles.utilityLeft}>
            <TransitionLink href="/#ho-wo" transitionLabel="INDEX" className={styles.backLink} data-pr-meta="">
              <span aria-hidden="true">←</span>
              <RollText>BACK TO INDEX</RollText>
            </TransitionLink>
            <span className={styles.caseNum} data-pr-meta="">
              CASE {project.number} / {totalCount}
            </span>
            <span className={`${styles.metaMuted} ${styles.metaWith}`} data-pr-meta="">
              {project.withCredit}
            </span>
            <span className={styles.metaMuted} data-pr-meta="">
              {project.year}
            </span>
          </div>

          {project.liveLink ? (
            <a
              id="pr-in-lv"
              href={project.liveLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.liveLink}
              data-pr-meta=""
            >
              <RollText hoverColor="#F3F1EC">{project.liveLink.label}</RollText>
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>

        <div className={styles.titleMask}>
          <h1 id="pr-title" className={styles.title} data-pr-title="">
            {project.title}
          </h1>
        </div>

        <div className={styles.rule} data-pr-rule="" aria-hidden="true" />
      </header>

      <div id="pr-body" className={styles.body}>
        <div id="pr-ga" ref={galleryRef} className={styles.gallery} onScroll={handleGalleryScroll}>
          {project.gallery.map((row, rowIdx) =>
            row.layout === 'full' ? (
              <div
                key={rowIdx}
                className={styles.singleFrame}
                data-gallery-frame=""
                onPointerMove={handleFrameMove}
                onPointerLeave={handleFrameLeave}
              >
                {renderMediaItem(row.item, project, false, rowIdx === 0)}
              </div>
            ) : (
              <div key={rowIdx} className={styles.pairRow} data-gallery-frame="">
                {row.items.map((item, itemIdx) => (
                  <div
                    key={itemIdx}
                    className={isPortrait(item) ? `${styles.slideItem} ${styles.portraitSlide}` : styles.slideItem}
                    onPointerMove={handleFrameMove}
                    onPointerLeave={handleFrameLeave}
                  >
                    {renderMediaItem(item, project, true, rowIdx === 0 && itemIdx === 0)}
                  </div>
                ))}
              </div>
            ),
          )}

          <div className={`${styles.nextBlock} ${styles.desktopNext}`}>
            <span className={`${styles.nextLabel} mono`}>NEXT CASE</span>
            <TransitionLink
              href={`/work/${next.slug}`}
              transitionLabel={`${next.number} · ${next.title}`}
              className={styles.nextLink}
            >
              <span>
                {next.number} — {next.title}
              </span>
              <span aria-hidden="true">→</span>
            </TransitionLink>
          </div>
        </div>

        {flatSlidesCount > 1 ? (
          <div className={`${styles.slideMeta} mono`} aria-live="polite">
            {String(slideIndex).padStart(2, '0')} / {String(flatSlidesCount).padStart(2, '0')} — SWIPE
          </div>
        ) : null}

        <aside id="pr-in" className={styles.infoPanel} aria-label="Case study dossier">
          <div className={styles.sectionBlock} data-pr-info="">
            <h2 className={`${styles.sectionLabel} mono`}>OVERVIEW</h2>
            <p className={styles.prose}>
              {project.summary} {project.context}
            </p>
          </div>

          <div className={styles.sectionBlock} data-pr-info="">
            <h2 className={`${styles.sectionLabel} mono`}>OUTCOME</h2>
            <p className={styles.prose}>{project.outcome}</p>
          </div>

          <div className={styles.sectionBlock} data-pr-info="">
            <h2 className={`${styles.sectionLabel} mono`}>ENGINEERING HIGHLIGHTS</h2>
            <ul className={styles.highlights}>
              {project.highlights.map((h) => (
                <li key={h} className={styles.highlightItem}>
                  <span className={styles.bullet} aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.sectionBlock} data-pr-info="">
            <h2 className={`${styles.sectionLabel} mono`}>STACK</h2>
            <div className={styles.stackTags}>
              {project.stack.map((item) => (
                <span key={item} className={`${styles.tag} mono`}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          {project.links.length > 0 ? (
            <div className={styles.sectionBlock} data-pr-info="">
              <h2 className={`${styles.sectionLabel} mono`}>LINKS</h2>
              <div className={styles.linksRow}>
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.extLink}
                  >
                    <RollText>{link.label}</RollText>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </aside>

        <div className={`${styles.nextBlock} ${styles.mobileNext}`}>
          <span className={`${styles.nextLabel} mono`}>NEXT CASE</span>
          <TransitionLink
            href={`/work/${next.slug}`}
            transitionLabel={`${next.number} · ${next.title}`}
            className={styles.nextLink}
          >
            <span>
              {next.number} — {next.title}
            </span>
            <span aria-hidden="true">→</span>
          </TransitionLink>
        </div>
      </div>
    </article>
  );
}

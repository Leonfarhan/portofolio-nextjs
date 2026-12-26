import type { Metadata } from 'next';
import { Magnetic } from '@/components/effects/Magnetic';
import { RollText } from '@/components/ui/RollText';
import { TransitionLink } from '@/components/ui/TransitionLink';
import { site } from '@/data/site';
import styles from './not-found.module.css';

export const metadata: Metadata = {
  title: '404',
  openGraph: {
    type: 'website',
    siteName: site.displayName,
    title: '404',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
};

export default function NotFoundPage() {
  return (
    <section id="nf-content" className={styles.screen} aria-label="Page not found">
      <h1 id="nf-title" className={styles.code}>
        404
      </h1>
      <p className={`${styles.caption} mono`}>ROUTE NOT FOUND — PORTFOLIO INDEX INTACT</p>
      <Magnetic strength={0.28}>
        <TransitionLink href="/" transitionLabel="INDEX" className={styles.cta}>
          <RollText hoverColor="#08080A">RETURN TO INDEX</RollText>
          <span aria-hidden="true">→</span>
        </TransitionLink>
      </Magnetic>
    </section>
  );
}

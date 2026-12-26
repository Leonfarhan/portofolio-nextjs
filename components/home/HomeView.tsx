'use client';

import { useEffect } from 'react';
import { KineticMarquee } from '@/components/effects/KineticMarquee';
import { TopRail } from '@/components/layout/TopRail';
import { FooterSection } from './FooterSection';
import { HeroSection } from './HeroSection';
import { StackSection } from './StackSection';
import { WorkIndex } from './WorkIndex';
import { usePortfolio } from '@/components/layout/PortfolioProvider';

const TOP_MARQUEE = [
  'SOFTWARE ENGINEER',
  'REACT & NEXT.JS',
  'GO BACKEND SERVICES',
  'POSTGRESQL LEDGERS',
  'PRODUCTION SYSTEMS',
  'JAKARTA · UTC+7',
];

const TOP_MARQUEE_SECONDARY = [
  'TYPESCRIPT',
  'HIGH-THROUGHPUT APIS',
  'TRANSACTIONAL PLATFORMS',
  'DOCKER & NGINX',
  'SYSTEM ARCHITECTURE',
  'CLEAN CODE',
];

const BOTTOM_MARQUEE = [
  'TERNAK KLIP',
  'CBT OPTIMAL',
  '8.4K+ USERS',
  '960K+ INTERACTIONS',
  'DOCKER & NGINX',
  'OPEN TO COLLABORATE',
];

type HomeViewProps = {
  initialAboutOpen?: boolean;
};

export function HomeView({ initialAboutOpen = false }: HomeViewProps) {
  const { openAbout } = usePortfolio();

  useEffect(() => {
    if (initialAboutOpen) openAbout();
  }, [initialAboutOpen, openAbout]);

  return (
    <>
      <TopRail />
      <HeroSection />
      <KineticMarquee
        items={TOP_MARQUEE}
        secondaryItems={TOP_MARQUEE_SECONDARY}
        tone="vermilion"
        baseSpeed={125}
        secondarySpeed={95}
      />
      <WorkIndex />
      <StackSection />
      <KineticMarquee items={BOTTOM_MARQUEE} tone="obsidian" baseSpeed={115} />
      <FooterSection />
    </>
  );
}

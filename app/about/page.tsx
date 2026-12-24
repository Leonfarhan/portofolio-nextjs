import type { Metadata } from 'next';
import { HomeView } from '@/components/home/HomeView';

export const metadata: Metadata = {
  title: 'About',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return <HomeView initialAboutOpen />;
}

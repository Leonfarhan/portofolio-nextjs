import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectDetail } from '@/components/work/ProjectDetail';
import { projects, site } from '@/data/site';
import { caseDescription, nextProject, projectIndex } from '@/lib/case';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const index = projectIndex(params.slug);
  if (index < 0) return {};
  const project = projects[index];
  const path = `/work/${project.slug}`;
  const description = caseDescription(project);
  return {
    title: project.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.displayName,
      title: project.title,
      description,
      url: path,
      images: [{ url: project.ogImage, width: 1200, height: 630, alt: project.title }],
    },
    twitter: { card: 'summary_large_image', title: project.title, description, images: [project.ogImage] },
  };
}

export default function CasePage({ params }: { params: { slug: string } }) {
  const index = projectIndex(params.slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = nextProject(index);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: caseDescription(project),
    url: `${site.url}/work/${project.slug}`,
    author: { '@type': 'Person', name: site.displayName, url: site.url },
  };

  return (
    <>
      <ProjectDetail project={project} next={next} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  );
}

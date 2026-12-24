import { projects, type Project } from '@/data/site';

export function projectIndex(slug: string): number {
  return projects.findIndex((project) => project.slug === slug);
}

export function nextProject(index: number): Project {
  return projects[(index + 1) % projects.length];
}

export function caseDescription(project: Project): string {
  const base = `${project.summary} ${project.outcome}`;
  if (base.length <= 160) return base;
  return project.summary.slice(0, 160);
}

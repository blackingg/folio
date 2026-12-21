import type { ReactNode } from "react";
import { DATA } from "@/data/resume";

export type ProjectImage = { src: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  href: string;
  dates: string;
  description: string;
  technologies: readonly string[];
  links: readonly { type: string; href: string; icon: ReactNode }[];
  featured?: boolean;
  /** The cover: the card in the ring, and the first slide of the gallery. */
  image: string;
  video?: string;
  /** Any further screenshots, shown after the cover on the project's page. */
  images?: readonly ProjectImage[];
};

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const PROJECTS: readonly Project[] = (
  DATA.projects as readonly Omit<Project, "slug">[]
).map((project) => ({ ...project, slug: slugify(project.title) }));

export const projectPath = (project: Project) => `/projects/${project.slug}`;

/** A project with its neighbours, in the order the ring shows them. */
export function getProject(slug: string) {
  const i = PROJECTS.findIndex((project) => project.slug === slug);
  if (i < 0) return null;
  return {
    project: PROJECTS[i],
    previous: PROJECTS[i - 1],
    next: PROJECTS[i + 1],
  };
}

export function getGallery(project: Project): ProjectImage[] {
  return [
    ...(project.image ? [{ src: project.image, alt: project.title }] : []),
    ...(project.images ?? []),
  ];
}

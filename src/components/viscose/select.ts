import { projectPath, type Project } from "@/data/projects";
import type { ViscoseProject } from "./viscose-carousel";

/**
 * Projects carry a rendered icon on every link, which cannot cross the
 * server/client boundary. Strip to plain data on the way through. Cards open
 * the project's own page; the live site and source stay in `links`.
 *
 * Projects with no screenshot are dropped: a card in the ring *is* its
 * artwork, and an empty atlas cell reads as a bug.
 */
export function toViscoseProjects(
  projects: readonly Project[],
): ViscoseProject[] {
  return projects
    .filter((p) => Boolean(p.image))
    .map((p) => ({
      title: p.title,
      href: projectPath(p),
      internal: true,
      dates: p.dates,
      description: p.description,
      technologies: p.technologies,
      image: p.image,
      links: p.links.map(({ type, href }) => ({ type, href })),
    }));
}

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectGallery } from "@/components/project-gallery";
import { Badge } from "@/components/ui/badge";
import {
  PROJECTS,
  getGallery,
  getProject,
  projectPath,
} from "@/data/projects";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const found = getProject(params.slug);
  if (!found) return {};
  const { title, description, image } = found.project;
  const url = projectPath(found.project);
  const images = image ? [image] : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

const quiet =
  "text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100";

export default function ProjectPage({ params }: Props) {
  const found = getProject(params.slug);
  if (!found) notFound();
  const { project, previous, next } = found;
  const gallery = getGallery(project);

  return (
    <main className="space-y-8">
      <Link
        href="/projects"
        className={`group inline-flex items-center gap-2 ${quiet}`}
      >
        <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-1" />
        All projects
      </Link>

      <header className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
          {project.title}
        </h1>
        <p className="text-sm tabular-nums text-neutral-500">{project.dates}</p>
      </header>

      {gallery.length > 0 && (
        // Keyed so that moving to another project starts at its first image.
        <ProjectGallery
          key={project.slug}
          images={gallery}
          title={project.title}
        />
      )}

      <p className="max-w-prose text-pretty leading-relaxed text-foreground/80">
        {project.description}
      </p>

      <div className="flex flex-wrap gap-1">
        {project.technologies.map((tech) => (
          <Badge
            key={tech}
            variant="secondary"
          >
            {tech}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {project.links.map((link) => {
          const external = link.href.startsWith("http");
          return (
            <Link
              key={link.href}
              href={link.href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
            >
              <Badge className="gap-2 px-3 py-1">
                {link.icon}
                {link.type}
              </Badge>
            </Link>
          );
        })}
      </div>

      <nav
        aria-label="More projects"
        className="flex justify-between gap-4 border-t pt-6"
      >
        {previous ? (
          <Link
            href={projectPath(previous)}
            className={`group inline-flex items-center gap-2 ${quiet}`}
          >
            <ChevronLeft className="size-4 shrink-0 transition-transform group-hover:-translate-x-1" />
            {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={projectPath(next)}
            className={`group inline-flex items-center gap-2 text-right ${quiet}`}
          >
            {next.title}
            <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </nav>
    </main>
  );
}

import * as React from 'react';
import { ArrowUpRight, Github, SearchX } from 'lucide-react';
import { Section } from '../layout/Section';
import { Container } from '../layout/Container';
import { SectionHeading } from '../layout/SectionHeading';
import { useReveal } from '../../hooks/useReveal';
import { projects } from '../../data/projects';
import { cn } from '../../lib/utils';

const FILTER_TAGS = [
  'all',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Node.js',
  'Angular',
] as const;

const Projects: React.FC = () => {
  const [activeFilter, setActiveFilter] = React.useState<string>('all');
  const [failedImages, setFailedImages] = React.useState<Record<string, boolean>>({});
  const ref = useReveal<HTMLDivElement>();

  const filtered = React.useMemo(
    () =>
      activeFilter === 'all'
        ? projects
        : projects.filter((p) => p.tags.includes(activeFilter)),
    [activeFilter]
  );

  return (
    <Section id="projects" tone="default" aria-label="Proyectos">
      <Container ref={ref}>
        <div data-reveal>
          <SectionHeading
            title="Trabajo que se puede tocar."
            description="Una selección de productos que diseñé, construí y desplegué. Cada uno resuelve un problema distinto y vive en producción."
            align="center"
          />
        </div>

        {/* Filter */}
        <div
          data-reveal
          role="group"
          aria-label="Filtrar proyectos por tecnología"
          className="mt-10 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-2"
          style={{ transitionDelay: '80ms' }}
        >
          {FILTER_TAGS.map((tag) => {
            const isActive = activeFilter === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(tag)}
                className={cn(
                  'relative inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-medium',
                  'transition-all duration-200',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  isActive
                    ? 'border-foreground bg-foreground text-background shadow-soft-sm'
                    : 'border-border bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground'
                )}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 rounded-full bg-background"
                  />
                )}
                {tag === 'all' ? 'Todos' : tag}
              </button>
            );
          })}
        </div>

        {/* Projects grid */}
        <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const coverHref = project.demoLink ?? project.sourceLink ?? '#';
            const isExternalCover = coverHref.startsWith('http');
            const imageFailed = Boolean(failedImages[project.id]);

            return (
              <li key={project.id} className="h-full">
                <article
                  className={cn(
                    'group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card',
                    'transition-all duration-300 ease-out-expo',
                    'hover:-translate-y-1 hover:border-foreground/15 hover:shadow-soft-lg'
                  )}
                >
                  {/* Cover */}
                  <a
                    href={coverHref}
                    target={isExternalCover ? '_blank' : undefined}
                    rel={isExternalCover ? 'noopener noreferrer' : undefined}
                    className="relative block aspect-[16/10] overflow-hidden border-b border-border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    aria-label={`Abrir ${project.title}`}
                  >
                    {imageFailed ? (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-secondary via-muted to-accent/50 px-6 text-center">
                        <span
                          aria-hidden="true"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background/80 font-mono text-xs font-semibold text-primary"
                        >
                          HR
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {project.title}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={project.image}
                        alt={project.title}
                        width={1280}
                        height={800}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                        }
                        className="h-full w-full object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-foreground/0 transition-colors duration-500 group-hover:bg-foreground/10"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 translate-x-1 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow-soft-sm backdrop-blur transition-all duration-300 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </a>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
                      {project.title}
                    </h3>
                    <p className="mt-2 flex-1 pb-5 text-sm leading-relaxed text-muted-foreground">
                      {project.description}
                    </p>

                    <div className="mt-auto flex items-center gap-4 border-t border-border pt-4">
                      {project.demoLink && (
                        <a
                          href={project.demoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Abrir demo de ${project.title}`}
                          className="group/link inline-flex items-center gap-1 rounded-md py-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          Demo
                          <ArrowUpRight
                            className="h-3.5 w-3.5 transition-transform duration-300 ease-out-expo group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      )}
                      {project.sourceLink && (
                        <a
                          href={project.sourceLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Ver código fuente de ${project.title} en GitHub`}
                          className="group/link inline-flex items-center gap-1.5 rounded-md py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          Código
                        </a>
                      )}
                      {!project.demoLink && !project.sourceLink && (
                        <span className="py-1.5 text-xs text-muted-foreground">
                          Próximamente
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        {filtered.length === 0 && (
          <div className="mt-16 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
            <SearchX className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">
              No hay proyectos con esta tecnología todavía.
            </p>
          </div>
        )}
      </Container>
    </Section>
  );
};

export default Projects;

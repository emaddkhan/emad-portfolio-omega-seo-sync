import { motion, useReducedMotion } from "motion/react";
import { PROJECTS, type ProjectItem, type ProjectTypeValue } from "../data/portfolio";
import {
  EDITORIAL_EASE,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";
import { ResilientImage } from "./ResilientImage";

interface SelectedWorkSectionProps {
  onSelectProjectType: (projectType: ProjectTypeValue) => void;
  onInspectProject: (project: ProjectItem) => void;
}

export function SelectedWorkSection({
  onSelectProjectType,
  onInspectProject,
}: SelectedWorkSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const featuredProject = PROJECTS.find((p) => p.featured);
  const secondaryProjects = PROJECTS.filter((p) => !p.featured);

  return (
    <section id="work" className="py-section md:py-section-lg bg-surface">
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
        <ScrollReveal className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-end">
          <div className="lg:col-span-8 flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-wider text-secondary">
              Selected Work
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary text-balance">
              Real projects, with code you can inspect.
            </h2>
          </div>
          <div className="hidden md:flex lg:col-span-4 lg:justify-end">
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Projects I have designed and built myself — dashboards, web apps
              and websites. Code is public on GitHub.
            </p>
          </div>
        </ScrollReveal>

        {featuredProject ? (
          <ScrollReveal delay={0.08} y={28}>
            <motion.article
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              className="group/card bg-surface-container-lowest rounded-xl border border-outline-variant p-gutter-md md:p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center shadow-sm hover:shadow-lg hover:border-primary/30 transition-[box-shadow,border-color] duration-surface-enter"
            >
              <button
                type="button"
                onClick={() => onInspectProject(featuredProject)}
                className="lg:col-span-7 overflow-hidden rounded-lg bg-surface-container group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                aria-label={`View case study for ${featuredProject.title}`}
              >
                <ResilientImage
                  src={featuredProject.imageUrl}
                  alt={featuredProject.imageAlt}
                  fallbackTitle={featuredProject.title}
                  className="w-full h-48 sm:h-64 lg:h-80 object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.035]"
                />
              </button>

              <div className="lg:col-span-5 flex flex-col gap-gutter-sm md:gap-gutter-md">
                {featuredProject.badges ? (
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    {featuredProject.badges.map((badge) => (
                      <span
                        key={badge.label}
                        className={`px-gutter-md py-1 rounded-full font-label text-label-md whitespace-nowrap shrink-0 ${
                          badge.tone === "green"
                            ? "bg-green-tint text-on-green-tint"
                            : "bg-coral-tint text-on-coral-tint"
                        }`}
                      >
                        {badge.label}
                      </span>
                    ))}
                  </div>
                ) : null}

                <h3 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                  <button
                    type="button"
                    onClick={() => onInspectProject(featuredProject)}
                    className="text-left hover:text-secondary transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    {featuredProject.title}
                  </button>
                </h3>

                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {featuredProject.summary}
                </p>

                <div className="pt-gutter-xs flex flex-wrap items-center gap-gutter-lg">
                  <a
                    href="#contact"
                    onClick={() => onSelectProjectType(featuredProject.projectType)}
                    className="group/cta inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary hover:text-primary transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    <span>{featuredProject.ctaLabel}</span>
                    <span
                      className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover/cta:translate-x-1"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onInspectProject(featuredProject)}
                    className="font-label text-label-md text-on-surface-variant hover:text-primary underline underline-offset-4 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    View case study
                  </button>
                  {featuredProject.linkUrl ? (
                    <a
                      href={featuredProject.linkUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-label text-label-md text-secondary hover:text-primary underline underline-offset-4 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                    >
                      {featuredProject.linkLabel ?? "View project"}
                    </a>
                  ) : null}
                </div>
              </div>
            </motion.article>
          </ScrollReveal>
        ) : null}

        <StaggerGroup
          staggerDelay={0.12}
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg md:gap-gutter-xl items-stretch"
        >
          {secondaryProjects.map((project) => (
            <StaggerItem key={project.id} className="h-full" y={28}>
              <motion.article
                whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.008 }}
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="group/card bg-surface-container-lowest rounded-xl border border-outline-variant p-gutter-md md:p-gutter-lg flex flex-col justify-between gap-gutter-md md:gap-gutter-lg shadow-sm hover:shadow-lg hover:border-primary/30 transition-[box-shadow,border-color] duration-surface-enter h-full"
              >
                <div className="flex flex-col gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => onInspectProject(project)}
                    className="overflow-hidden rounded-lg bg-surface-container group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    aria-label={`View case study for ${project.title}`}
                  >
                    <ResilientImage
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      fallbackTitle={project.title}
                      className="w-full h-48 md:h-64 object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.035]"
                    />
                  </button>

                  <header className="flex flex-col gap-gutter-xs">
                    {project.kicker ? (
                      <span className="font-label text-label-md text-secondary">
                        {project.kicker}
                      </span>
                    ) : null}
                    <h3 className="font-headline text-headline-lg-mobile md:text-headline-md text-primary">
                      <button
                        type="button"
                        onClick={() => onInspectProject(project)}
                        className="text-left hover:text-secondary transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                      >
                        {project.title}
                      </button>
                    </h3>
                  </header>

                  <p className="font-body text-body-md text-on-surface-variant text-pretty">
                    {project.summary}
                  </p>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <a
                    href="#contact"
                    onClick={() => onSelectProjectType(project.projectType)}
                    className="group/cta inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-secondary transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    <span>{project.ctaLabel}</span>
                    <span
                      className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover/cta:translate-x-1"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onInspectProject(project)}
                    className="font-label text-label-md text-on-surface-variant hover:text-primary underline underline-offset-4 transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                  >
                    Details
                  </button>
                </footer>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}

import { motion, useReducedMotion } from "motion/react";
import { SERVICES, TECH_STACK, type ProjectTypeValue } from "../data/portfolio";
import {
  EDITORIAL_EASE,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";
import { UpworkSection } from "./UpworkSection";

interface ServicesAndStackSectionProps {
  onSelectProjectType: (projectType: ProjectTypeValue) => void;
}

export function ServicesAndStackSection({
  onSelectProjectType,
}: ServicesAndStackSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <section
        id="services"
        className="py-section md:py-section-lg bg-gradient-to-b from-surface-container-low to-surface"
      >
        <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <ScrollReveal className="max-w-2xl flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-wider text-secondary">
              Services
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary text-balance">
              What I can build for you.
            </h2>
            <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
              Clear communication, clean React code, and honest timelines —
              whether it is a first website or a full dashboard.
            </p>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.1}
            className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-xl items-stretch"
          >
            {SERVICES.map((service) => (
              <StaggerItem key={service.id} className="h-full" y={26}>
                <motion.article
                  whileHover={prefersReducedMotion ? undefined : { y: -5, scale: 1.008 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className="group bg-surface-container-lowest rounded-xl border border-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-md md:gap-gutter-lg h-full shadow-xs hover:shadow-md hover:border-primary/30 transition-[box-shadow,border-color] duration-surface-enter"
                >
                  <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-state-change group-hover:scale-110 ${
                        service.tone === "coral"
                          ? "bg-coral-tint text-on-coral-tint"
                          : "bg-green-tint text-on-green-tint"
                      }`}
                    >
                      <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                        {service.icon}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-md text-primary">
                      {service.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant text-pretty">
                      {service.description}
                    </p>
                  </div>

                  <footer>
                    <a
                      href="#contact"
                      onClick={() => onSelectProjectType(service.projectType)}
                      className="group/cta inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-secondary transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                    >
                      <span>{service.ctaLabel}</span>
                      <span
                        className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover/cta:translate-x-1"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </a>
                  </footer>
                </motion.article>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <UpworkSection />

      <section className="py-section bg-surface">
        <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl">
          <ScrollReveal y={24}>
            <div className="rounded-xl bg-green-tint/70 border border-outline-variant p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
              <div className="lg:col-span-4 flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md uppercase tracking-wider text-secondary">
                  Tech Stack
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-primary">
                  My current tech stack.
                </h2>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  The tools I actually use in my projects, from React frontends to
                  Node.js and MongoDB backends.
                </p>
              </div>

              <StaggerGroup
                staggerDelay={0.09}
                className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg"
              >
                {TECH_STACK.map((group) => (
                  <StaggerItem key={group.title} y={20}>
                    <motion.div
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                      className="bg-surface-container-lowest rounded-lg p-gutter-lg border border-outline-variant flex flex-col gap-gutter-sm h-full hover:shadow-sm hover:border-primary/30 transition-[box-shadow,border-color] duration-state-change"
                    >
                      <h3 className="font-title text-title-md text-primary">
                        {group.title}
                      </h3>
                      <div className="flex flex-wrap gap-gutter-xs">
                        {group.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-gutter-sm py-1 rounded-sm bg-surface-container text-on-surface font-label text-label-md whitespace-nowrap transition-transform duration-state-change hover:-translate-y-0.5 hover:bg-green-tint/70 hover:text-primary"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}

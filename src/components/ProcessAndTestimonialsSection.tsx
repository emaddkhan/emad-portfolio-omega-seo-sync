import { motion, useReducedMotion } from "motion/react";
import { PROCESS_STEPS, TESTIMONIALS } from "../data/portfolio";
import {
  AnimatedCounter,
  EDITORIAL_EASE,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

export function ProcessAndTestimonialsSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <section id="process" className="py-section md:py-section-lg bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <ScrollReveal className="max-w-2xl flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-wider text-secondary">
              How I Work
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary text-balance">
              A calm, transparent path from brief to launch.
            </h2>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.09}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm md:gap-gutter-lg items-stretch"
          >
            {PROCESS_STEPS.map((step, index) => (
              <StaggerItem key={step.title} className="h-full" y={24}>
                <motion.div
                  whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="group relative bg-surface-container-lowest rounded-xl border border-outline-variant p-gutter-md md:p-gutter-lg flex sm:flex-col items-start gap-gutter-md h-full hover:shadow-md hover:border-primary/30 transition-[box-shadow,border-color] duration-surface-enter"
                >
                  <div className="flex sm:w-full items-center justify-between gap-gutter-sm shrink-0">
                    <span
                      className={`inline-flex w-10 h-10 rounded-full items-center justify-center shrink-0 transition-transform duration-state-change group-hover:scale-110 ${
                        step.tone === "coral"
                          ? "bg-coral-tint text-on-coral-tint"
                          : "bg-green-tint text-on-green-tint"
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        {step.icon}
                      </span>
                    </span>
                    <span className="hidden sm:inline-block font-label text-label-md text-outline">
                      <AnimatedCounter
                        to={index + 1}
                        from={0}
                        padTo={2}
                        durationMs={650 + index * 120}
                      />
                    </span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
                    <h3 className="font-title text-title-md md:text-title-lg text-primary">
                      {step.title}
                    </h3>
                    <p className="font-body text-body-sm md:text-body-md text-on-surface-variant text-pretty">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      <section className="py-section md:py-section-lg bg-surface">
        <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <ScrollReveal className="flex items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
              <span className="font-label text-label-md uppercase tracking-wider text-secondary">
                Background &amp; Proof
              </span>
              <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary">
                Real credentials, not claims.
              </h2>
            </div>
          </ScrollReveal>

          <StaggerGroup
            staggerDelay={0.1}
            className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-xl items-stretch"
          >
            {TESTIMONIALS.map((item) => (
              <StaggerItem key={item.author} className="h-full" y={24}>
                <motion.blockquote
                  whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                  transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                  className={`rounded-xl border border-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-md md:gap-gutter-lg h-full hover:shadow-md transition-shadow duration-surface-enter ${
                    item.highlighted ? "bg-coral-tint/60" : "bg-surface-container-low"
                  }`}
                >
                  <p
                    className={`font-body text-body-md md:text-body-lg text-pretty ${
                      item.highlighted ? "text-on-coral-tint" : "text-on-surface"
                    }`}
                  >
                    {item.quote}
                  </p>
                  <footer className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                    <cite
                      className={`not-italic font-title text-title-md ${
                        item.highlighted ? "text-on-coral-tint" : "text-primary"
                      }`}
                    >
                      {item.author}
                    </cite>
                    <span
                      className={`font-body text-body-sm ${
                        item.highlighted ? "text-on-coral-tint" : "text-on-surface-variant"
                      }`}
                    >
                      {item.role}
                    </span>
                  </footer>
                </motion.blockquote>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}

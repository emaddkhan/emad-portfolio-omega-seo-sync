import { motion, useReducedMotion } from "motion/react";
import {
  PORTRAIT_IMAGE_URL,
  WHAT_I_BUILD_ITEMS,
  type ProjectTypeValue,
} from "../data/portfolio";
import {
  EDITORIAL_EASE,
  MagneticLink,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";
import { ResilientImage } from "./ResilientImage";

interface HeroSectionProps {
  introReady?: boolean;
  onSelectCapability: (projectType: ProjectTypeValue) => void;
  onStartProject: () => void;
}

export function HeroSection({
  introReady = true,
  onSelectCapability,
  onStartProject,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimateIn = prefersReducedMotion || introReady;

  const entrance = (delay: number, y = 22) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: shouldAnimateIn ? { opacity: 1, y: 0 } : { opacity: 0, y },
          transition: {
            duration: 0.7,
            delay,
            ease: EDITORIAL_EASE,
          },
        };

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-surface via-coral-tint/40 to-green-tint/60 py-gutter-xl md:py-section">
        {/* Subtle animated gradient sheen & floating organic shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="animate-hero-gradient absolute -inset-12 bg-[radial-gradient(circle_at_18%_22%,rgba(255,109,83,0.11),transparent_42%),radial-gradient(circle_at_84%_72%,rgba(0,46,39,0.08),transparent_46%)]" />
          <div className="animate-hero-float-a absolute -top-20 right-[8%] w-72 h-72 md:w-96 md:h-96 rounded-full bg-coral-tint/70 blur-3xl opacity-80" />
          <div className="animate-hero-float-b absolute -bottom-24 left-[6%] w-64 h-64 md:w-80 md:h-80 rounded-full bg-green-tint/90 blur-3xl opacity-85" />
          <div className="animate-hero-float-b hidden lg:block absolute top-14 right-[39%] w-24 h-24 rounded-full border border-primary/10" />
          <div className="animate-hero-float-a hidden lg:block absolute bottom-12 right-[6%] w-16 h-16 rounded-full border border-secondary-container/25" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-gutter-lg">
            <motion.span
              {...entrance(0.06, 16)}
              role="status"
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-surface-container-lowest text-on-green-tint border border-outline-variant shadow-sm"
            >
              <span
                className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-secondary-container shrink-0"
                aria-hidden="true"
              />
              <span className="font-label text-label-md">
                <span className="sm:hidden">Available for freelance &amp; internships</span>
                <span className="hidden sm:inline">
                  Available for freelance projects &amp; internships · Karachi &amp; Remote
                </span>
              </span>
            </motion.span>

            <motion.h1
              {...entrance(0.15, 26)}
              className="font-display text-display-xl-mobile lg:text-display-xl text-primary text-balance"
            >
              Websites &amp; React apps, built with care.
            </motion.h1>

            <motion.p
              {...entrance(0.25, 22)}
              className="font-body text-body-md md:text-body-lg text-on-surface-variant max-w-prose text-pretty"
            >
              I’m Emad Khan, a frontend and React developer based in Karachi and a
              BS Software Engineering student at DHA Suffa University. I build
              fast, clean websites, web applications and dashboards for
              businesses — and I’m open to freelance projects and internships.
            </motion.p>

            <motion.div
              {...entrance(0.35, 18)}
              className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm sm:gap-gutter-md pt-gutter-xs"
            >
              <MagneticLink
                href="#contact"
                onClick={() => onStartProject()}
                strength={0.28}
                className="group inline-flex items-center justify-center gap-gutter-sm w-full sm:w-auto px-gutter-lg lg:px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container hover:shadow-lg transition-all duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Start a Project</span>
                <span
                  className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  arrow_outward
                </span>
              </MagneticLink>

              <motion.a
                href="#work"
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                className="inline-flex items-center justify-center gap-gutter-sm w-full sm:w-auto px-gutter-lg lg:px-gutter-xl py-3.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container hover:border-primary/40 hover:shadow-sm transition-all duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Explore Selected Work</span>
              </motion.a>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
            animate={
              shouldAnimateIn
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 28, scale: 0.96 }
            }
            transition={{
              duration: 0.78,
              delay: prefersReducedMotion ? 0 : 0.22,
              ease: EDITORIAL_EASE,
            }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <motion.div
              whileHover={prefersReducedMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="group relative w-full max-w-md rounded-xl bg-surface-container-lowest p-gutter-sm md:p-gutter-md border border-outline-variant shadow-sm hover:shadow-md transition-shadow duration-surface-enter"
            >
              <div className="overflow-hidden rounded-lg">
                <ResilientImage
                  src={PORTRAIT_IMAGE_URL}
                  alt="Portrait of Emad Khan, Frontend and React Developer in Karachi"
                  fallbackTitle="Emad Khan"
                  className="w-full h-72 md:h-auto md:aspect-[3/4] object-cover object-[50%_22%] rounded-lg transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-gutter-sm md:mt-gutter-md flex items-center justify-between gap-gutter-md px-gutter-xs pb-gutter-xs md:pb-0">
                <div>
                  <p className="font-title text-title-md text-on-surface">
                    Emad Khan
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Frontend &amp; React Developer
                  </p>
                </div>
                <span className="px-gutter-sm md:px-gutter-md py-1 rounded-full bg-coral-tint text-on-coral-tint font-label text-label-md whitespace-nowrap shrink-0">
                  Karachi, PK
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="border-y border-outline-variant bg-surface-container-low py-gutter-lg md:py-gutter-xl">
        <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-lg items-center">
          <ScrollReveal className="lg:col-span-4" y={16}>
            <p className="font-label text-label-md uppercase tracking-wider text-secondary">
              What I build
            </p>
            <p className="hidden md:block font-body text-body-md text-on-surface-variant mt-gutter-xs">
              Dean’s List Fall 2025 · CodeAlpha intern · Squad Coders diploma
            </p>
          </ScrollReveal>
          <StaggerGroup
            staggerDelay={0.07}
            className="lg:col-span-8 flex flex-wrap items-center lg:justify-end gap-gutter-sm md:gap-gutter-md"
          >
            {WHAT_I_BUILD_ITEMS.map((item) => (
              <StaggerItem key={item.label} y={14}>
                <motion.button
                  type="button"
                  onClick={() => onSelectCapability(item.projectType)}
                  whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                  className="px-gutter-md py-1.5 md:py-2 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-md md:font-title md:text-title-md text-primary hover:border-primary hover:bg-green-tint/50 hover:shadow-sm transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {item.label}
                </motion.button>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}

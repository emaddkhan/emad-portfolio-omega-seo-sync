import { motion, useReducedMotion } from "motion/react";
import { PACKAGES, type PackageItem } from "../data/portfolio";
import {
  EDITORIAL_EASE,
  MagneticLink,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

interface PackagesSectionProps {
  onSelectPackage: (pkg: PackageItem) => void;
}

export function PackagesSection({ onSelectPackage }: PackagesSectionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="packages"
      className="py-section md:py-section-lg bg-gradient-to-br from-green-tint/50 via-surface to-coral-tint/40"
    >
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
        <ScrollReveal className="max-w-2xl flex flex-col gap-gutter-xs md:gap-gutter-sm">
          <span className="font-label text-label-md uppercase tracking-wider text-secondary">
            Engagement Options
          </span>
          <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary text-balance">
            Ways we can work together.
          </h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Every project is scoped to your exact goals and budget — from a
            focused business website to a custom web app.
          </p>
        </ScrollReveal>

        <StaggerGroup
          staggerDelay={0.1}
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-xl items-stretch"
        >
          {PACKAGES.map((pkg) => {
            const isFeatured = Boolean(pkg.featured);
            return (
              <StaggerItem key={pkg.id} className="h-full" y={28}>
                <motion.div
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : isFeatured
                        ? { y: -6, scale: 1.012 }
                        : { y: -5, scale: 1.008 }
                  }
                  transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                  className={`rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg h-full transition-[box-shadow,border-color] duration-surface-enter ${
                    isFeatured
                      ? "bg-primary text-on-primary shadow-sm hover:shadow-xl"
                      : "bg-surface-container-lowest border border-outline-variant hover:shadow-md hover:border-primary/30"
                  }`}
                >
                  <div className="flex flex-col gap-gutter-sm md:gap-gutter-md">
                    <span
                      className={`font-label text-label-md ${
                        isFeatured ? "text-on-primary-container" : "text-secondary"
                      }`}
                    >
                      {pkg.kicker}
                    </span>
                    <h3
                      className={`font-headline text-headline-md ${
                        isFeatured ? "text-on-primary" : "text-primary"
                      }`}
                    >
                      {pkg.title}
                    </h3>
                    <p
                      className={`font-body text-body-md ${
                        isFeatured ? "text-on-primary-container" : "text-on-surface-variant"
                      }`}
                    >
                      {pkg.description}
                    </p>
                    <ul
                      className={`flex flex-col gap-gutter-xs font-body text-body-sm ${
                        isFeatured ? "text-on-primary" : "text-on-surface"
                      }`}
                    >
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-gutter-xs">
                          <span
                            className={`material-symbols-outlined text-title-md shrink-0 ${
                              isFeatured ? "text-secondary-container" : "text-primary"
                            }`}
                            aria-hidden="true"
                          >
                            check_circle
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {isFeatured ? (
                    <MagneticLink
                      href="#contact"
                      onClick={() => onSelectPackage(pkg)}
                      strength={0.22}
                      className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-full font-label text-label-lg transition-all duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 bg-secondary-container text-on-secondary-container hover:opacity-95 hover:shadow-md focus-visible:outline-secondary-container"
                    >
                      <span>{pkg.ctaLabel}</span>
                    </MagneticLink>
                  ) : (
                    <motion.a
                      href="#contact"
                      onClick={() => onSelectPackage(pkg)}
                      whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                      className="inline-flex items-center justify-center px-gutter-lg py-3 rounded-full font-label text-label-lg transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 border border-outline-variant bg-surface-container-low text-primary hover:bg-primary hover:text-on-primary focus-visible:outline-primary"
                    >
                      <span>{pkg.ctaLabel}</span>
                    </motion.a>
                  )}
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}

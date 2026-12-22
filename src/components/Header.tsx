import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useState } from "react";
import { EDITORIAL_EASE, MagneticLink } from "./MotionPrimitives";

const NAV_LINKS = [
  { href: "#work", label: "Selected Work" },
  { href: "#services", label: "Services" },
  { href: "#process", label: "Process" },
  { href: "#packages", label: "Packages" },
  { href: "#faq", label: "FAQ" },
];

interface HeaderProps {
  onStartProject: () => void;
}

export function Header({ onStartProject }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-sm md:gap-8">
        <a
          href="#top"
          className="flex items-center gap-gutter-sm group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
        >
          <span
            className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-secondary-container transition-transform duration-state-change group-hover:scale-125"
            aria-hidden="true"
          />
          <span className="font-headline text-headline-sm text-primary tracking-tight transition-colors duration-state-change group-hover:text-primary-container">
            Emad Khan
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-gutter-lg lg:gap-gutter-xl"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-1 font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
            >
              <span>{link.label}</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-secondary-container origin-left scale-x-0 transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <MagneticLink
            href="#contact"
            onClick={() => onStartProject()}
            strength={0.2}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md md:px-gutter-lg py-2 md:py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md md:text-label-lg hover:bg-primary-container hover:shadow-md transition-all duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Start a Project</span>
          </MagneticLink>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container text-on-surface hover:bg-surface-container-high active:scale-95 transition-all duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {/* Subtle hairline scroll-progress bar */}
      {!prefersReducedMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-secondary-container/80 origin-left"
        />
      ) : null}

      <AnimatePresence initial={false}>
        {mobileMenuOpen ? (
          <motion.nav
            key="mobile-menu"
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            className="md:hidden overflow-hidden border-t border-outline-variant bg-surface-container-low"
          >
            <div className="px-page-margin pb-gutter-md flex flex-col gap-gutter-sm pt-gutter-sm">
              {NAV_LINKS.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: prefersReducedMotion ? 0 : index * 0.035,
                    ease: EDITORIAL_EASE,
                  }}
                  className="py-1.5 font-label text-label-lg text-on-surface hover:text-primary transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

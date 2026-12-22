import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import type { ProjectItem, ProjectTypeValue } from "../data/portfolio";
import {
  AnimatedCounter,
  EDITORIAL_EASE,
  MagneticLink,
} from "./MotionPrimitives";
import { ResilientImage } from "./ResilientImage";

interface CaseStudyModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onRequestSimilar: (projectType: ProjectTypeValue, note: string) => void;
}

export function CaseStudyModal({
  project,
  onClose,
  onRequestSimilar,
}: CaseStudyModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, onClose]);

  const numericYear = project ? Number.parseInt(project.year, 10) : NaN;

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="case-study-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/60 backdrop-blur-xs p-gutter-md"
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-surface-container-lowest rounded-xl border border-outline-variant shadow-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-label text-label-md text-secondary">
                  {project.client} ·{" "}
                  {Number.isFinite(numericYear) ? (
                    <AnimatedCounter
                      to={numericYear}
                      from={numericYear - 6}
                      durationMs={650}
                    />
                  ) : (
                    project.year
                  )}
                </p>
                <h3
                  id="case-study-title"
                  className="font-headline text-headline-lg-mobile md:text-headline-lg text-primary"
                >
                  {project.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close case study"
                className="w-10 h-10 rounded-full bg-surface-container text-on-surface flex items-center justify-center hover:bg-surface-container-high active:scale-95 transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="overflow-hidden rounded-lg bg-surface-container border border-outline-variant">
              <ResilientImage
                src={project.imageUrl}
                alt={project.imageAlt}
                fallbackTitle={project.title}
                className="w-full h-56 sm:h-72 object-cover"
              />
            </div>

            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {project.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg pt-gutter-sm border-t border-outline-variant">
              <div className="flex flex-col gap-gutter-sm">
                <h4 className="font-title text-title-md text-primary">
                  Highlights
                </h4>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
                  {project.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-gutter-xs">
                      <span
                        className="material-symbols-outlined text-primary text-title-md shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h4 className="font-title text-title-md text-primary">
                  Scope &amp; Deliverables
                </h4>
                <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
                  {project.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-gutter-xs">
                      <span
                        className="material-symbols-outlined text-secondary text-title-md shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        arrow_right
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-gutter-md pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-lg py-2.5 rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-lg hover:bg-surface-container active:scale-98 transition-all"
              >
                Close
              </button>
              {project.linkUrl ? (
                <motion.a
                  href={project.linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={prefersReducedMotion ? undefined : { y: -1, scale: 1.015 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
                >
                  <span>{project.linkLabel ?? "View project"}</span>
                </motion.a>
              ) : null}
              <MagneticLink
                href="#contact"
                strength={0.2}
                onClick={() =>
                  onRequestSimilar(
                    project.projectType,
                    `Interested in a build similar to ${project.title}.`
                  )
                }
                className="group inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container hover:shadow-md transition-all"
              >
                <span>{project.ctaLabel}</span>
                <span
                  className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  arrow_outward
                </span>
              </MagneticLink>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PORTRAIT_IMAGE_URL } from "../data/portfolio";

interface LoadingScreenProps {
  isVisible: boolean;
  onComplete: () => void;
}

export function LoadingScreen({ isVisible, onComplete }: LoadingScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const assetsReadyRef = useRef(false);

  useEffect(() => {
    if (!isVisible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    let cancelled = false;
    assetsReadyRef.current = false;

    const fontPromise =
      typeof document !== "undefined" && "fonts" in document
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const imagePromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.referrerPolicy = "no-referrer";
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = PORTRAIT_IMAGE_URL;
      window.setTimeout(resolve, 900);
    });

    Promise.all([fontPromise, imagePromise]).then(() => {
      if (!cancelled) {
        assetsReadyRef.current = true;
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    if (prefersReducedMotion) {
      setProgress(100);
      const timer = window.setTimeout(onComplete, 1800);
      return () => window.clearTimeout(timer);
    }

    let frameId = 0;
    let completeTimer: number | null = null;
    const startTime = performance.now();
    const minDurationMs = 2650;
    setProgress(0);

    function tick(now: number) {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / minDurationMs, 1);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const ready = assetsReadyRef.current;
      const targetCap = ready ? 100 : 88;
      const nextValue = Math.min(Math.round(eased * 100), targetCap);

      setProgress((prev) => (nextValue > prev ? nextValue : prev));

      if (ratio < 1 || !ready) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        completeTimer = window.setTimeout(onComplete, 350);
      }
    }

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      if (completeTimer !== null) {
        window.clearTimeout(completeTimer);
      }
    };
  }, [isVisible, prefersReducedMotion, onComplete]);

  const formattedProgress = String(progress).padStart(2, "0");

  return (
    <AnimatePresence>
      {isVisible ? (
        <motion.div
          key="editorial-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Emad Khan portfolio"
          initial={{ y: 0, opacity: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.25 } }
              : {
                  y: "-100%",
                  transition: {
                    duration: 0.72,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }
          }
          className="fixed inset-0 z-50 bg-primary text-surface flex flex-col justify-between px-page-margin md:px-gutter-xl lg:px-14 py-gutter-lg md:py-gutter-xl overflow-hidden select-none"
        >
          {/* Subtle atmospheric radial sheen matching the hero palette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(255,109,83,0.16),transparent_44%),radial-gradient(circle_at_15%_85%,rgba(201,251,239,0.10),transparent_48%)]"
          />

          {/* Top Editorial Hairline Header */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-7xl w-full mx-auto flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-primary-container"
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="w-2.5 h-2.5 rounded-full bg-secondary-container shrink-0"
                aria-hidden="true"
              />
              <span className="font-headline text-headline-sm text-surface tracking-tight">
                Emad Khan
              </span>
            </div>

            <span className="font-body text-body-sm text-on-primary-container tabular-nums">
              Karachi · 2026
            </span>
          </motion.div>

          {/* Center Typographic Focal Anchor */}
          <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-col items-start gap-gutter-md my-auto py-gutter-xl">
            <div className="overflow-hidden">
              <motion.p
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="font-label text-label-md text-secondary-container tracking-wider uppercase"
              >
                Frontend &amp; React Engineering
              </motion.p>
            </div>

            <div className="overflow-hidden">
              <motion.h1
                initial={{ y: "105%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-[3rem] leading-[1.02] sm:text-[4.5rem] lg:text-[6.25rem] font-bold tracking-[-0.03em] text-surface text-balance"
              >
                Emad Khan
              </motion.h1>
            </div>

            {/* Synchronized Coral Hairline Rule */}
            <div className="w-full max-w-md h-[2px] bg-primary-container overflow-hidden rounded-full mt-gutter-xs">
              <motion.div
                className="h-full w-full bg-secondary-container origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: progress / 100 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              />
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="font-body text-body-md md:text-body-lg text-on-primary-container/90 max-w-lg text-pretty"
            >
              Websites, custom React applications, and dashboards built
              for clarity and conversion.
            </motion.p>
          </div>

          {/* Bottom Progress Bar & Tabular Percentage */}
          <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-col gap-gutter-md">
            <div className="flex items-end justify-between gap-gutter-md">
              <button
                type="button"
                onClick={onComplete}
                className="font-label text-label-md text-on-primary-container/80 hover:text-surface transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-surface rounded-sm whitespace-nowrap"
              >
                Skip intro
              </button>

              <div className="flex items-baseline gap-1 font-display text-[2.5rem] sm:text-[3.5rem] leading-none font-bold text-surface tabular-nums">
                <span>{formattedProgress}</span>
                <span className="font-body text-title-md text-secondary-container font-semibold">
                  %
                </span>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="w-full h-px bg-primary-container overflow-hidden"
            >
              <motion.div
                className="h-full w-full bg-surface origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: progress / 100 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

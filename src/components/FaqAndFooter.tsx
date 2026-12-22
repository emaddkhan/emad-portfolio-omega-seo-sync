import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { FAQS } from "../data/portfolio";
import {
  AnimatedCounter,
  EDITORIAL_EASE,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

export function FaqAndFooter() {
  const prefersReducedMotion = useReducedMotion();
  const [openIndices, setOpenIndices] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    FAQS.forEach((faq, idx) => {
      if (faq.defaultOpen) initial[idx] = true;
    });
    return initial;
  });

  function toggleFaq(index: number) {
    setOpenIndices((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }

  return (
    <>
      <section id="faq" className="py-section md:py-section-lg bg-surface-container-low">
        <div className="max-w-4xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <ScrollReveal className="md:text-center flex flex-col gap-gutter-xs md:gap-gutter-sm">
            <span className="font-label text-label-md uppercase tracking-wider text-secondary">
              FAQ
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary">
              Common questions before we start.
            </h2>
          </ScrollReveal>

          <StaggerGroup staggerDelay={0.08} className="flex flex-col gap-gutter-sm md:gap-gutter-md">
            {FAQS.map((faq, index) => {
              const isOpen = Boolean(openIndices[index]);
              const panelId = `faq-panel-${index}`;
              return (
                <StaggerItem key={faq.question} y={18}>
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-gutter-md md:p-gutter-lg hover:border-primary/30 hover:shadow-xs transition-[border-color,box-shadow] duration-state-change">
                    <button
                      type="button"
                      onClick={() => toggleFaq(index)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full flex items-center justify-between gap-gutter-md cursor-pointer text-left font-title text-title-md md:text-title-lg text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-sm"
                    >
                      <span>{faq.question}</span>
                      <span
                        className={`material-symbols-outlined text-secondary transition-transform duration-state-change shrink-0 ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                        aria-hidden="true"
                      >
                        add
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          id={panelId}
                          key="content"
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, height: 0 }
                          }
                          animate={{ opacity: 1, height: "auto" }}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, height: 0 }
                          }
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pt-gutter-sm md:pt-gutter-md">
                            <p className="font-body text-body-sm md:text-body-md text-on-surface-variant">
                              {faq.answer}
                            </p>
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      <footer className="bg-primary text-on-primary pt-gutter-xl md:pt-section pb-24">
        <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
          <ScrollReveal className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-start pb-gutter-lg md:pb-gutter-xl border-b border-primary-container">
            <div className="md:col-span-6 flex flex-col gap-gutter-xs md:gap-gutter-sm">
              <p className="font-headline text-headline-sm md:text-headline-md text-on-primary">
                Ready to build something thoughtful?
              </p>
              <p className="font-body text-body-sm md:text-body-md text-on-primary-container max-w-md">
                Frontend &amp; React development from Karachi, Pakistan — open to
                freelance projects and internships worldwide.
              </p>
            </div>

            <div className="md:col-span-3 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-primary-container uppercase tracking-wider">
                Navigation
              </span>
              <a
                href="#work"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                Selected Work
              </a>
              <a
                href="#services"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                Services
              </a>
              <a
                href="#packages"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                Packages
              </a>
              <a
                href="#contact"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                Contact
              </a>
            </div>

            <div className="md:col-span-3 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-primary-container uppercase tracking-wider">
                Direct
              </span>
              <a
                href="mailto:emadkhan.yousufzai@gmail.com"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                emadkhan.yousufzai@gmail.com
              </a>
              <a
                href="https://www.linkedin.com/in/emaddkhan/"
                target="_blank"
                rel="noreferrer"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/emaddkhan"
                target="_blank"
                rel="noreferrer"
                className="font-body text-body-md text-on-primary hover:text-secondary-container hover:translate-x-0.5 transition-all duration-state-change w-fit"
              >
                GitHub
              </a>
              <span className="font-body text-body-md text-on-primary-container">
                Karachi, Pakistan
              </span>
            </div>
          </ScrollReveal>

          <div className="pb-gutter-lg border-b border-primary-container flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-on-primary-container uppercase tracking-wider">
              Websites by Industry
            </span>
            <nav
              aria-label="Websites by industry"
              className="flex flex-wrap items-center gap-x-gutter-md gap-y-1.5 font-body text-body-sm text-on-primary-container"
            >
              <a
                href="/websites-for-dentists"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Dentists
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-clinics"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Clinics
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-real-estate-agents"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Real Estate Agents
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-law-firms"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Law Firms
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-restaurants"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Restaurants
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-salons-and-spas"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Salons and Spas
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-coffee-shops"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Coffee Shops
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-gyms-and-fitness-coaches"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Gyms and Fitness Coaches
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-photographers"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Photographers
              </a>
              <span aria-hidden="true" className="opacity-40">·</span>
              <a
                href="/websites-for-plumbers-and-hvac-companies"
                className="hover:text-secondary-container transition-colors duration-state-change"
              >
                Websites for Plumbers and HVAC Companies
              </a>
            </nav>
          </div>

          <ScrollReveal delay={0.1} y={24} className="flex flex-col gap-gutter-md">
            <p className="font-display text-display-xl-mobile lg:text-display-xl text-on-primary tracking-tight leading-none select-none">
              EMAD KHAN
            </p>
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-on-primary-container">
              <span>
                © <AnimatedCounter to={2026} from={2020} durationMs={800} /> Emad Khan. All rights reserved.
              </span>
              <span>Websites · Web Apps · Dashboards</span>
            </div>
          </ScrollReveal>
        </div>
      </footer>
    </>
  );
}

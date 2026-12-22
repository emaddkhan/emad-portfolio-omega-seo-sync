import { motion, useReducedMotion } from "motion/react";
import {
  EDITORIAL_EASE,
  MagneticLink,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

const UPWORK_PROFILE_URL =
  "https://www.upwork.com/freelancers/~015e4632bd4fc2b79e";

interface UpworkOffer {
  id: string;
  title: string;
  price: string;
  delivery: string;
  description: string;
  icon: string;
  tone: "coral" | "green";
}

const UPWORK_OFFERS: UpworkOffer[] = [
  {
    id: "landing-page",
    title: "Landing Page",
    price: "from $100",
    delivery: "3 days",
    description:
      "A focused, responsive landing page built to present your offer clearly and turn visitors into enquiries.",
    icon: "web",
    tone: "coral",
  },
  {
    id: "business-website",
    title: "Business Website",
    price: "from $200",
    delivery: "7 days",
    description:
      "A multi-page responsive website for businesses that need a strong online presence and clean contact flows.",
    icon: "storefront",
    tone: "green",
  },
  {
    id: "website-redesign",
    title: "Website Redesign",
    price: "from $150",
    delivery: "5 days",
    description:
      "Refresh an existing site with a cleaner layout, sharper typography, and reliable mobile responsiveness.",
    icon: "brush",
    tone: "coral",
  },
  {
    id: "react-dashboard",
    title: "React Dashboard",
    price: "from $420",
    delivery: "14 days",
    description:
      "A custom React web app or dashboard with structured views, clean components, and API integration.",
    icon: "dashboard",
    tone: "green",
  },
];

export function UpworkSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="upwork"
      className="py-section md:py-section-lg bg-surface-container-low/70 border-y border-outline-variant/60"
    >
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl flex flex-col gap-gutter-lg md:gap-gutter-xl">
        <ScrollReveal className="max-w-2xl flex flex-col gap-gutter-xs md:gap-gutter-sm">
          <span className="font-label text-label-md uppercase tracking-wider text-secondary">
            UPWORK
          </span>
          <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary text-balance">
            Work with me on Upwork.
          </h2>
          <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
            Hire Emad Khan, a Frontend &amp; React Developer from Karachi, for
            business websites and React web apps — with secure payments and
            clear milestones through Upwork.
          </p>
        </ScrollReveal>

        <StaggerGroup
          staggerDelay={0.09}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch"
        >
          {UPWORK_OFFERS.map((offer) => (
            <StaggerItem key={offer.id} className="h-full" y={24}>
              <motion.article
                whileHover={
                  prefersReducedMotion ? undefined : { y: -5, scale: 1.008 }
                }
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                className="group bg-surface-container-lowest rounded-xl border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full shadow-xs hover:shadow-md hover:border-primary/30 transition-[box-shadow,border-color] duration-surface-enter"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform duration-state-change group-hover:scale-110 ${
                      offer.tone === "coral"
                        ? "bg-coral-tint text-on-coral-tint"
                        : "bg-green-tint text-on-green-tint"
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-headline-sm"
                      aria-hidden="true"
                    >
                      {offer.icon}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 pt-gutter-xs">
                    <h3 className="font-headline text-headline-sm text-primary">
                      {offer.title}
                    </h3>
                    <p className="font-label text-label-md tabular-nums flex flex-wrap items-center gap-1.5">
                      <span className="text-secondary">{offer.price}</span>
                      <span
                        className="text-outline"
                        aria-hidden="true"
                      >
                        ·
                      </span>
                      <span className="text-on-surface-variant">
                        {offer.delivery}
                      </span>
                    </p>
                  </div>

                  <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                    {offer.description}
                  </p>
                </div>

                <footer>
                  <motion.a
                    href={UPWORK_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={
                      prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }
                    }
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.98 }
                    }
                    transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    className="group/btn inline-flex items-center justify-center gap-gutter-xs w-full px-gutter-md py-2.5 min-h-[44px] rounded-full border border-outline-variant bg-surface-container-low text-primary font-label text-label-lg hover:bg-primary hover:text-on-primary hover:border-primary transition-colors duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>View on Upwork</span>
                    <span
                      className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                      aria-hidden="true"
                    >
                      arrow_outward
                    </span>
                  </motion.a>
                </footer>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <ScrollReveal delay={0.08} y={20}>
          <div className="rounded-xl bg-primary text-on-primary p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-md md:gap-gutter-xl">
            <p className="font-headline text-headline-sm md:text-headline-md text-on-primary text-balance max-w-2xl">
              Prefer Upwork? Start a project there — same quality, protected
              payments.
            </p>

            <MagneticLink
              href={UPWORK_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              strength={0.22}
              className="group inline-flex items-center justify-center gap-gutter-xs w-full md:w-auto px-gutter-lg lg:px-gutter-xl py-3 min-h-[44px] rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-95 hover:shadow-md transition-all duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-container"
            >
              <span>Hire me on Upwork</span>
              <span
                className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                arrow_outward
              </span>
            </MagneticLink>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

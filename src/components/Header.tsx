import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EDITORIAL_EASE, MagneticLink } from "./MotionPrimitives";

interface NicheNavItem {
  number: number;
  name: string;
  description: string;
  href: string;
}

const NICHE_NAV_ITEMS: NicheNavItem[] = [
  {
    number: 1,
    name: "Dentists",
    description: "online appointment booking",
    href: "/websites-for-dentists",
  },
  {
    number: 2,
    name: "Clinics",
    description: "doctor profiles and booking",
    href: "/websites-for-clinics",
  },
  {
    number: 3,
    name: "Real Estate Agents",
    description: "property listings and search",
    href: "/websites-for-real-estate-agents",
  },
  {
    number: 4,
    name: "Law Firms",
    description: "practice areas and consultation",
    href: "/websites-for-law-firms",
  },
  {
    number: 5,
    name: "Restaurants",
    description: "menu and reservations",
    href: "/websites-for-restaurants",
  },
  {
    number: 6,
    name: "Salons & Spas",
    description: "services and booking",
    href: "/websites-for-salons-and-spas",
  },
  {
    number: 7,
    name: "Coffee Shops",
    description: "menu, location and orders",
    href: "/websites-for-coffee-shops",
  },
  {
    number: 8,
    name: "Gyms & Fitness Coaches",
    description: "memberships and class schedules",
    href: "/websites-for-gyms-and-fitness-coaches",
  },
  {
    number: 9,
    name: "Photographers",
    description: "galleries and packages",
    href: "/websites-for-photographers",
  },
  {
    number: 10,
    name: "Plumbers & HVAC Companies",
    description: "emergency calls and quotes",
    href: "/websites-for-plumbers-and-hvac-companies",
  },
];

type ActiveNavKey = "home" | "services" | "projects" | "contact";

interface HeaderProps {
  onStartProject: () => void;
}

export function Header({ onStartProject }: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileNichesOpen, setMobileNichesOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<ActiveNavKey>("home");

  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const dropdownTriggerRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Track active homepage section lightly as the visitor scrolls
  useEffect(() => {
    const sections: Array<{ id: string; key: ActiveNavKey }> = [
      { id: "contact", key: "contact" },
      { id: "services", key: "services" },
      { id: "work", key: "projects" },
    ];

    function handleScroll() {
      const scrollPos = window.scrollY + 180;
      if (window.scrollY < 160) {
        setActiveNav("home");
        return;
      }
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveNav(sec.key);
          return;
        }
      }
      setActiveNav("home");
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown & mobile drawer on outside click or Escape key
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (dropdownOpen) {
          setDropdownOpen(false);
          dropdownTriggerRef.current?.focus();
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        }
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen, mobileMenuOpen]);

  function handleNavigateSection(key: ActiveNavKey) {
    setActiveNav(key);
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }

  function handleStartProjectClick() {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    setActiveNav("contact");
    onStartProject();
  }

  const pillLinkClass = (isActive: boolean) =>
    `px-3.5 py-2 rounded-full font-label text-label-md lg:text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
      isActive
        ? "bg-primary text-on-primary"
        : "text-on-surface-variant hover:text-primary hover:bg-green-tint/70"
    }`;

  return (
    <header className="sticky top-0 z-40 pt-3 md:pt-4 px-page-margin md:px-gutter-lg pointer-events-none">
      <div
        ref={navContainerRef}
        className="relative max-w-6xl mx-auto pointer-events-auto"
      >
        {/* Floating Ivory Pill Bar */}
        <div className="relative flex items-center justify-between gap-2 md:gap-4 px-3.5 sm:px-4 md:px-5 py-2 rounded-full bg-surface/95 backdrop-blur-md border border-outline-variant/85 shadow-[0_10px_30px_rgba(0,46,39,0.09)]">
          {/* Brand */}
          <a
            href="#top"
            onClick={() => handleNavigateSection("home")}
            className="flex items-center gap-2 pl-1 group whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-full"
          >
            <span
              className="w-2.5 h-2.5 rounded-full bg-secondary-container transition-transform duration-state-change group-hover:scale-125"
              aria-hidden="true"
            />
            <span className="font-headline text-title-lg md:text-headline-sm text-primary tracking-tight transition-colors duration-state-change group-hover:text-primary-container">
              Emad Khan
            </span>
          </a>

          {/* Desktop Pill Tabs */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            <a
              href="#top"
              aria-current={activeNav === "home" ? "page" : undefined}
              onClick={() => handleNavigateSection("home")}
              className={pillLinkClass(activeNav === "home")}
            >
              Home
            </a>

            <a
              href="#services"
              aria-current={activeNav === "services" ? "location" : undefined}
              onClick={() => handleNavigateSection("services")}
              className={pillLinkClass(activeNav === "services")}
            >
              Services
            </a>

            <button
              ref={dropdownTriggerRef}
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              aria-controls="websites-for-dropdown"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-label text-label-md lg:text-label-lg transition-all duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                dropdownOpen
                  ? "bg-secondary-container text-on-secondary-container shadow-xs"
                  : "bg-coral-tint text-on-coral-tint border border-secondary-container/40 hover:bg-secondary-container/25"
              }`}
            >
              <span>Websites for</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className={`transition-transform duration-200 ease-out ${
                  dropdownOpen ? "rotate-180" : "rotate-0"
                }`}
              >
                <path
                  d="M5.5 7.75L10 12.25L14.5 7.75"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <a
              href="#work"
              aria-current={activeNav === "projects" ? "location" : undefined}
              onClick={() => handleNavigateSection("projects")}
              className={pillLinkClass(activeNav === "projects")}
            >
              Projects
            </a>

            <a
              href="#contact"
              aria-current={activeNav === "contact" ? "location" : undefined}
              onClick={() => handleNavigateSection("contact")}
              className={pillLinkClass(activeNav === "contact")}
            >
              Contact
            </a>
          </nav>

          {/* Right CTA & Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <MagneticLink
              href="#contact"
              onClick={handleStartProjectClick}
              strength={0.18}
              className="hidden sm:inline-flex items-center justify-center px-4 md:px-5 py-2.5 min-h-[40px] rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md md:text-label-lg hover:opacity-95 hover:shadow-md transition-all duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-container"
            >
              <span>Start a Project</span>
            </MagneticLink>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container text-primary hover:bg-green-tint active:scale-95 transition-all duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>

          {/* Subtle scroll-progress bar clipped cleanly inside bottom edge */}
          {!prefersReducedMotion ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-8 right-8 bottom-0 h-[2px] overflow-hidden rounded-full"
            >
              <motion.div
                style={{ scaleX }}
                className="h-full w-full bg-secondary-container/75 origin-left"
              />
            </div>
          ) : null}
        </div>

        {/* Desktop 'Websites for' Mega Dropdown Card */}
        <AnimatePresence>
          {dropdownOpen ? (
            <motion.div
              id="websites-for-dropdown"
              role="region"
              aria-label="Websites for every business"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -10, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -8, scale: 0.985 }
              }
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="hidden lg:block absolute left-0 right-0 top-full mt-3 rounded-xl bg-surface border border-outline-variant shadow-[0_24px_60px_rgba(0,46,39,0.16)] p-6 xl:p-7"
            >
              <div className="grid grid-cols-12 gap-6 items-stretch">
                {/* 10 Niche Pages in 2 Columns */}
                <div className="col-span-8 flex flex-col gap-4">
                  <div className="flex items-center justify-between px-1">
                    <span className="font-label text-label-md uppercase tracking-wider text-secondary">
                      WEBSITES FOR EVERY BUSINESS
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {NICHE_NAV_ITEMS.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        onClick={() => setDropdownOpen(false)}
                        className="group flex items-start gap-3 px-3 py-2.5 rounded-lg text-on-surface hover:bg-primary hover:text-surface transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <span className="w-7 h-7 rounded-full bg-coral-tint text-on-coral-tint group-hover:bg-secondary-container group-hover:text-on-secondary-container font-label text-label-sm tabular-nums flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-state-change">
                          {item.number}
                        </span>
                        <span className="flex flex-col min-w-0">
                          <span className="font-title text-label-lg text-primary group-hover:text-surface leading-snug transition-colors duration-state-change">
                            {item.name}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-variant group-hover:text-on-primary-container leading-snug transition-colors duration-state-change">
                            {item.description}
                          </span>
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Deep-Green Featured Panel */}
                <div className="col-span-4 rounded-lg bg-primary text-on-primary p-6 flex flex-col justify-between gap-5">
                  <div className="flex flex-col gap-3">
                    <span className="font-label text-label-sm uppercase tracking-wider text-secondary-container">
                      Custom Scope
                    </span>
                    <h3 className="font-headline text-headline-md text-on-primary leading-snug text-balance">
                      Not sure? Tell me about your business
                    </h3>
                    <p className="font-body text-body-sm text-on-primary-container text-pretty">
                      Share your goals, pages, and timeline — I’ll reply with a
                      clear plan and honest quote for your website.
                    </p>
                  </div>

                  <a
                    href="#contact"
                    onClick={handleStartProjectClick}
                    className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-95 hover:shadow-md transition-all duration-state-change whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-container"
                  >
                    <span>Start a Project</span>
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      arrow_outward
                    </span>
                  </a>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Mobile Navigation Panel */}
        <AnimatePresence>
          {mobileMenuOpen ? (
            <motion.nav
              key="mobile-nav-panel"
              id="mobile-nav-panel"
              aria-label="Mobile navigation"
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -10, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -8, scale: 0.985 }
              }
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              className="lg:hidden mt-2.5 rounded-xl bg-surface border border-outline-variant shadow-[0_20px_50px_rgba(0,46,39,0.16)] p-4 max-h-[82vh] overflow-y-auto"
            >
              <div className="flex flex-col gap-1.5">
                <a
                  href="#top"
                  aria-current={activeNav === "home" ? "page" : undefined}
                  onClick={() => handleNavigateSection("home")}
                  className={`px-4 py-2.5 rounded-lg font-label text-label-lg transition-colors ${
                    activeNav === "home"
                      ? "bg-primary text-on-primary"
                      : "text-primary hover:bg-green-tint/70"
                  }`}
                >
                  Home
                </a>

                <a
                  href="#services"
                  aria-current={activeNav === "services" ? "location" : undefined}
                  onClick={() => handleNavigateSection("services")}
                  className={`px-4 py-2.5 rounded-lg font-label text-label-lg transition-colors ${
                    activeNav === "services"
                      ? "bg-primary text-on-primary"
                      : "text-primary hover:bg-green-tint/70"
                  }`}
                >
                  Services
                </a>

                {/* Expandable 'Websites for' list */}
                <div className="rounded-lg border border-secondary-container/35 bg-coral-tint/55 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setMobileNichesOpen((prev) => !prev)}
                    aria-expanded={mobileNichesOpen}
                    aria-controls="mobile-niches-list"
                    className="w-full flex items-center justify-between px-4 py-2.5 font-label text-label-lg text-on-coral-tint cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <span>Websites for</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                      className={`transition-transform duration-200 ease-out ${
                        mobileNichesOpen ? "rotate-180" : "rotate-0"
                      }`}
                    >
                      <path
                        d="M5.5 7.75L10 12.25L14.5 7.75"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  <AnimatePresence initial={false}>
                    {mobileNichesOpen ? (
                      <motion.div
                        id="mobile-niches-list"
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
                        transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                        className="overflow-hidden border-t border-secondary-container/25 bg-surface"
                      >
                        <div className="p-2 flex flex-col gap-1">
                          <span className="px-2.5 pt-1 pb-1 font-label text-label-sm uppercase tracking-wider text-secondary">
                            WEBSITES FOR EVERY BUSINESS
                          </span>
                          {NICHE_NAV_ITEMS.map((item) => (
                            <a
                              key={item.href}
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="group flex items-start gap-2.5 px-2.5 py-2 rounded-md hover:bg-primary hover:text-surface transition-colors"
                            >
                              <span className="w-6 h-6 rounded-full bg-coral-tint text-on-coral-tint group-hover:bg-secondary-container group-hover:text-on-secondary-container font-label text-label-sm tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                                {item.number}
                              </span>
                              <span className="flex flex-col">
                                <span className="font-title text-body-sm font-semibold text-primary group-hover:text-surface leading-snug">
                                  {item.name}
                                </span>
                                <span className="font-body text-label-sm text-on-surface-variant group-hover:text-on-primary-container leading-snug">
                                  {item.description}
                                </span>
                              </span>
                            </a>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                <a
                  href="#work"
                  aria-current={activeNav === "projects" ? "location" : undefined}
                  onClick={() => handleNavigateSection("projects")}
                  className={`px-4 py-2.5 rounded-lg font-label text-label-lg transition-colors ${
                    activeNav === "projects"
                      ? "bg-primary text-on-primary"
                      : "text-primary hover:bg-green-tint/70"
                  }`}
                >
                  Projects
                </a>

                <a
                  href="#contact"
                  aria-current={activeNav === "contact" ? "location" : undefined}
                  onClick={() => handleNavigateSection("contact")}
                  className={`px-4 py-2.5 rounded-lg font-label text-label-lg transition-colors ${
                    activeNav === "contact"
                      ? "bg-primary text-on-primary"
                      : "text-primary hover:bg-green-tint/70"
                  }`}
                >
                  Contact
                </a>

                <div className="pt-2 mt-1 border-t border-outline-variant/60">
                  <a
                    href="#contact"
                    onClick={handleStartProjectClick}
                    className="inline-flex items-center justify-center w-full px-5 py-3 min-h-[44px] rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-95 transition-opacity"
                  >
                    Start a Project
                  </a>
                </div>
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState, type FormEvent } from "react";
import type { ProjectTypeValue } from "../data/portfolio";
import { EDITORIAL_EASE, MagneticButton, ScrollReveal } from "./MotionPrimitives";

interface ContactSectionProps {
  selectedProjectType: ProjectTypeValue;
  selectedBudget: string;
  selectedTimeline?: string;
  prefillNote?: string;
  prefillName?: string;
  prefillEmail?: string;
}

export function ContactSection({
  selectedProjectType,
  selectedBudget,
  selectedTimeline = "this-month",
  prefillNote,
  prefillName,
  prefillEmail,
}: ContactSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState<ProjectTypeValue>(selectedProjectType);
  const [budget, setBudget] = useState(selectedBudget);
  const [timeline, setTimeline] = useState(selectedTimeline);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    setProjectType(selectedProjectType);
  }, [selectedProjectType]);

  useEffect(() => {
    setBudget(selectedBudget);
  }, [selectedBudget]);

  useEffect(() => {
    setTimeline(selectedTimeline);
  }, [selectedTimeline]);

  useEffect(() => {
    if (prefillNote) {
      setDetails(prefillNote);
    }
  }, [prefillNote]);

  useEffect(() => {
    if (prefillName) {
      setName(prefillName);
    }
  }, [prefillName]);

  useEffect(() => {
    if (prefillEmail) {
      setEmail(prefillEmail);
    }
  }, [prefillEmail]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(
        "https://formsubmit.co/ajax/emadkhan.yousufzai@gmail.com",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            company,
            projectType,
            budget,
            timeline,
            details,
            _subject: `New portfolio inquiry from ${name}`,
            _template: "table",
          }),
        }
      );

      if (!response.ok) {
        setFeedback({
          type: "error",
          text: "Please check your inquiry details and try again, or email emadkhan.yousufzai@gmail.com directly.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: "Thanks! Your message has been sent to Emad. He will review it and reply by email.",
      });
      setName("");
      setEmail("");
      setCompany("");
      setDetails("");
    } catch {
      setFeedback({
        type: "error",
        text: "Unable to send right now. Please try again or email emadkhan.yousufzai@gmail.com.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="py-section md:py-section-lg bg-surface">
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-lg lg:px-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
        <ScrollReveal className="lg:col-span-5 flex flex-col gap-gutter-sm md:gap-gutter-md">
          <span className="font-label text-label-md uppercase tracking-wider text-secondary">
            Start a Conversation
          </span>
          <h2 className="font-display text-display-md-mobile lg:text-display-md text-primary text-balance">
            Tell me about your project.
          </h2>
          <p className="font-body text-body-md md:text-body-lg text-on-surface-variant text-pretty">
            Share a few details about what you’re building, your target timeline,
            and budget range. I’ll review your brief and respond with clear next
            steps.
          </p>

          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="mt-gutter-sm md:mt-gutter-md p-gutter-lg rounded-xl bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-sm hover:shadow-sm transition-shadow duration-state-change"
          >
            <div className="flex items-center gap-gutter-sm text-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                location_on
              </span>
              <span className="font-title text-title-md">
                Based in Karachi, working worldwide
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Open to freelance projects and internships worldwide. Email:
              emadkhan.yousufzai@gmail.com · LinkedIn and GitHub: emaddkhan
            </p>
          </motion.div>
        </ScrollReveal>

        <ScrollReveal
          delay={0.1}
          y={26}
          className="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant p-gutter-lg lg:p-gutter-xl shadow-sm"
        >
          <form
            id="inquiry-form"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md md:gap-gutter-lg"
          >
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Full Name
              </span>
              <input
                type="text"
                name="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Work Email
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-md"
                >
                  mail
                </span>
                <input
                  type="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  inputMode="email"
                  className="w-full rounded-md bg-surface border border-outline-variant pl-10 pr-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Company / Organization
              </span>
              <input
                type="text"
                name="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Your company (optional)"
                className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Project Type
              </span>
              <select
                name="projectType"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectTypeValue)}
                className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="website">Business Website / Landing Page</option>
                <option value="webapp">Custom React Web App</option>
                <option value="dashboard">Dashboard / Admin Panel</option>
                <option value="design-system">API Integration / Frontend Improvements</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Budget Range
              </span>
              <select
                name="budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="under-500">Under $500</option>
                <option value="500-1500">$500 – $1,500</option>
                <option value="1500-plus">$1,500+</option>
                <option value="discuss">Let’s discuss scope first</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Target Timeline
              </span>
              <select
                name="timeline"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              >
                <option value="immediate">As soon as possible</option>
                <option value="this-month">Starting this month</option>
                <option value="1-2-months">Within 1–2 months</option>
                <option value="flexible">Flexible timeline</option>
              </select>
            </label>

            <label className="md:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">
                Project Details
              </span>
              <textarea
                name="details"
                rows={4}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Briefly describe what you're building, key features or pages needed, and any existing links..."
                className="w-full rounded-md bg-surface border border-outline-variant px-gutter-md py-2.5 md:py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 transition-colors duration-state-change focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="md:col-span-2 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-gutter-md pt-gutter-xs">
              <MagneticButton
                type="submit"
                disabled={submitting}
                strength={0.24}
                className="group inline-flex items-center justify-center gap-gutter-sm w-full sm:w-auto px-gutter-lg lg:px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container hover:shadow-lg disabled:opacity-60 transition-all duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>{submitting ? "Sending Inquiry..." : "Send Project Inquiry"}</span>
                <span
                  className="material-symbols-outlined text-title-md transition-transform duration-state-change group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  send
                </span>
              </MagneticButton>

              <AnimatePresence mode="wait">
                {feedback ? (
                  <motion.p
                    key={feedback.text}
                    role="status"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                    className={`font-body text-body-sm rounded-lg px-gutter-md py-2 ${
                      feedback.type === "success"
                        ? "bg-green-tint text-on-green-tint"
                        : "bg-coral-tint text-on-coral-tint"
                    }`}
                  >
                    {feedback.text}
                  </motion.p>
                ) : null}
              </AnimatePresence>
            </div>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
}

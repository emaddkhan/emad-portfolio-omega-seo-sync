import emadPortraitImg from "../assets/images/emad-portrait.jpg";
import projectHrmsImg from "../assets/images/project-hrms.webp";
import projectPortfolioImg from "../assets/images/project-portfolio.webp";
import projectTmdbImg from "../assets/images/project-tmdb.webp";

export type ProjectTypeValue = "website" | "webapp" | "dashboard" | "design-system";

export interface ProjectItem {
  id: string;
  featured?: boolean;
  badges?: Array<{ label: string; tone: "green" | "coral" }>;
  kicker?: string;
  title: string;
  summary: string;
  ctaLabel: string;
  projectType: ProjectTypeValue;
  imageUrl: string;
  imageAlt: string;
  client: string;
  year: string;
  outcomes: string[];
  deliverables: string[];
  linkUrl?: string;
  linkLabel?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  icon: string;
  tone: "coral" | "green";
  projectType: ProjectTypeValue;
}

export interface TechGroup {
  title: string;
  skills: string[];
}

export interface ProcessStep {
  title: string;
  description: string;
  icon: string;
  tone: "coral" | "green";
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  highlighted?: boolean;
}

export interface PackageItem {
  id: string;
  kicker: string;
  title: string;
  description: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
  projectType: ProjectTypeValue;
  suggestedBudget: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export const PORTRAIT_IMAGE_URL = emadPortraitImg;

export const WHAT_I_BUILD_ITEMS: Array<{ label: string; projectType: ProjectTypeValue }> = [
  { label: "Business Websites", projectType: "website" },
  { label: "React Web Apps", projectType: "webapp" },
  { label: "Dashboards", projectType: "dashboard" },
  { label: "API Integrations", projectType: "design-system" },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "hrms",
    featured: true,
    badges: [
      { label: "Web App & Dashboards", tone: "green" },
      { label: "Node.js · Express · MongoDB", tone: "coral" },
    ],
    title: "HRMS — Human Resource Management System",
    summary:
      "A role-based HR management system I built with separate admin, HR and employee dashboards. Employees apply for leave, HR and admins approve or reject requests, and admins manage users and roles — with JWT authentication, bcrypt password hashing and profile image uploads.",
    ctaLabel: "Build something similar",
    projectType: "dashboard",
    imageUrl: projectHrmsImg,
    imageAlt: "HRMS dashboard interface",
    client: "Personal project",
    year: "2026",
    outcomes: [
      "Three role-based dashboards: admin, HR and employee, each with its own views and permissions.",
      "Leave application and approval workflow with status tracking.",
      "Secure authentication with JWT and bcrypt, plus profile image uploads.",
    ],
    deliverables: [
      "Express + EJS Server-Rendered App",
      "MongoDB / Mongoose Data Models",
      "JWT Auth, Sessions & File Uploads",
    ],
    linkUrl: "https://github.com/emaddkhan/hrms",
    linkLabel: "View code on GitHub",
  },
  {
    id: "tmdb-movie-explorer",
    kicker: "Web App · React & Tailwind CSS",
    title: "TMDB Movie Explorer",
    summary:
      "A movie discovery web app powered by the TMDB API, with search, trailers, rich movie detail pages with cast and media, person pages, and artwork-driven colour theming that adapts each page to the movie poster.",
    ctaLabel: "Request a web app like this",
    projectType: "webapp",
    imageUrl: projectTmdbImg,
    imageAlt: "TMDB Movie Explorer interface",
    client: "Personal project",
    year: "2026",
    outcomes: [
      "Live search and browsing powered by the TMDB API.",
      "Detail, cast and person pages with trailers and media galleries.",
      "Artwork-driven colour theming extracted from movie posters.",
    ],
    deliverables: [
      "React + React Router Frontend",
      "Tailwind CSS Responsive UI",
      "TMDB REST API Integration",
    ],
    linkUrl: "https://github.com/emaddkhan/tmdb-movie-explorer",
    linkLabel: "View code on GitHub",
  },
  {
    id: "portfolio",
    kicker: "Portfolio · React & Animations",
    title: "Personal Portfolio Website",
    summary:
      "My own portfolio website with animations, a working contact form and a chatbot that answers questions and estimates project scope — designed and built to present my work to freelance clients and employers.",
    ctaLabel: "Plan your website",
    projectType: "website",
    imageUrl: projectPortfolioImg,
    imageAlt: "Personal portfolio website",
    client: "Personal project",
    year: "2026",
    outcomes: [
      "Animated, responsive design built for clients and employers.",
      "Working contact form with project inquiry details.",
      "Chatbot that answers questions and estimates project scope.",
    ],
    deliverables: [
      "React Frontend with Motion Animations",
      "Contact Form & Inquiry Flow",
      "Chatbot Estimation Assistant",
    ],
    linkUrl: "https://emad-portfolio-omega.vercel.app",
    linkLabel: "Visit live portfolio",
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "websites",
    title: "Business Websites & Landing Pages",
    description:
      "Fast, professional websites and landing pages for businesses that need a strong online presence and a clear way for customers to get in touch.",
    ctaLabel: "Discuss a website",
    icon: "web",
    tone: "coral",
    projectType: "website",
  },
  {
    id: "webapps",
    title: "React Web Apps & Dashboards",
    description:
      "Custom React web applications and admin dashboards with clean interfaces, role-based views and reliable API integration.",
    ctaLabel: "Scope a web app",
    icon: "deployed_code",
    tone: "green",
    projectType: "webapp",
  },
  {
    id: "dashboards",
    title: "API Integration & Frontend Improvements",
    description:
      "Connecting your frontend to existing APIs, fixing responsiveness and polish, and improving the parts of your site users actually touch.",
    ctaLabel: "Plan an improvement",
    icon: "monitoring",
    tone: "coral",
    projectType: "dashboard",
  },
];

export const TECH_STACK: TechGroup[] = [
  {
    title: "Core Frontend",
    skills: ["React", "JavaScript", "TypeScript", "HTML5 & CSS3", "Tailwind CSS"],
  },
  {
    title: "Backend & Data",
    skills: ["Node.js", "Express", "MongoDB", "REST APIs", "Firebase"],
  },
  {
    title: "Tools & More",
    skills: ["Git & GitHub", "React Native", "GSAP", "Responsive Design"],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    title: "Discovery & Scope",
    description:
      "We discuss your goals, the pages or features you need, and a realistic timeline and budget before any code is written.",
    icon: "forum",
    tone: "coral",
  },
  {
    title: "Structure & UI",
    description:
      "I plan the layout and components so the design works well on both desktop and mobile from the start.",
    icon: "architecture",
    tone: "green",
  },
  {
    title: "Iterative Build",
    description:
      "You get staging links along the way to test real pages, copy and responsiveness while I build.",
    icon: "code",
    tone: "coral",
  },
  {
    title: "Launch & Handover",
    description:
      "Final checks, deployment, and a clean handover of the code and documentation so you can maintain it easily.",
    icon: "rocket_launch",
    tone: "green",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "Dean's List, Fall 2025 — recognised for academic performance in the BS Software Engineering programme at DHA Suffa University, with a CGPA of 3.75.",
    author: "DHA Suffa University",
    role: "BS Software Engineering (2025–2029)",
  },
  {
    quote:
      "Completed a one-month front-end development internship at CodeAlpha, building responsive web projects with HTML, CSS and JavaScript. Certificate issued March 2025.",
    author: "CodeAlpha",
    role: "Frontend Developer Intern",
    highlighted: true,
  },
  {
    quote:
      "One-year front-end development diploma from Squad Coders (2023–2024), covering HTML, CSS, JavaScript, React and Tailwind CSS — plus 10,000+ followers following my developer journey on LinkedIn.",
    author: "Squad Coders",
    role: "Front-End Development Diploma",
  },
];

export const PACKAGES: PackageItem[] = [
  {
    id: "marketing-site",
    kicker: "Fixed Scope",
    title: "Business Website",
    description:
      "A professional website or landing page for a business that needs to look credible online and turn visitors into enquiries.",
    features: [
      "Responsive desktop & mobile build",
      "Contact / inquiry form included",
      "Fast loading & basic SEO setup",
    ],
    ctaLabel: "Inquire for Website",
    projectType: "website",
    suggestedBudget: "under-500",
  },
  {
    id: "webapp-dashboard",
    kicker: "Most Requested",
    title: "Web App or Dashboard",
    description:
      "A custom React web application or dashboard with user roles, data views and API integration, scoped to your exact needs.",
    features: [
      "React frontend + Node.js backend if needed",
      "Role-based dashboards & data views",
      "API integration & milestone demos",
    ],
    ctaLabel: "Scope Your Web App",
    featured: true,
    projectType: "webapp",
    suggestedBudget: "500-1500",
  },
  {
    id: "retainer",
    kicker: "Ongoing Help",
    title: "Frontend Improvements",
    description:
      "Ongoing help improving an existing site: new pages, responsiveness fixes, API connections and UI polish.",
    features: [
      "Small tasks with quick turnaround",
      "Async updates & staging links",
      "Honest scope before starting",
    ],
    ctaLabel: "Discuss Your Needs",
    projectType: "design-system",
    suggestedBudget: "discuss",
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "What types of projects do you take on?",
    answer:
      "Business websites and landing pages, React web apps and dashboards, and API integration or frontend improvements on existing sites. You can see real examples of my work in the Selected Work section above, with code on GitHub.",
    defaultOpen: true,
  },
  {
    question: "Do you work with clients outside Karachi?",
    answer:
      "Yes. I'm based in Karachi, Pakistan and I work remotely — I'm open to freelance projects and internships worldwide, and I'm comfortable with async updates and scheduled overlap calls.",
  },
  {
    question: "Can you integrate with our existing backend or APIs?",
    answer:
      "Yes. I connect React frontends to REST APIs and backends, and I also build backends myself with Node.js, Express and MongoDB when a project needs one.",
  },
  {
    question: "How is pricing structured?",
    answer:
      "Pricing depends on scope. Small websites are quoted as a fixed price, larger web apps in milestones. Tell me what you need through the contact form and I'll reply with an honest estimate — no obligation.",
  },
  {
    question: "Are you a student?",
    answer:
      "Yes — I'm a BS Software Engineering student at DHA Suffa University (2025–2029), on the Dean's List for Fall 2025, with a one-year front-end diploma from Squad Coders and a front-end internship at CodeAlpha. I take on freelance work alongside my studies and I'm also open to internships.",
  },
];

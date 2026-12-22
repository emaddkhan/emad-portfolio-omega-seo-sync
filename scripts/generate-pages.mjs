import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const CONTENT_FILE = path.join(ROOT_DIR, "content", "pages.json");

function resolveSiteBaseUrl() {
  const raw = String(process.env.SITE_URL || "").trim().replace(/\/+$/, "");
  if (raw && /^https?:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/.test(raw)) {
    return raw;
  }
  return "https://emad-portfolio-omega.vercel.app";
}

export const SITE_BASE_URL = resolveSiteBaseUrl();
export const UPWORK_URL = "https://www.upwork.com/freelancers/~015e4632bd4fc2b79e";

export const CORE_10_SERVICES = [
  { num: 1, slug: "hire-react-developer", name: "Hire React Developer", desc: "custom React web apps and UI" },
  { num: 2, slug: "hire-remote-react-developer", name: "Hire Remote React Developer", desc: "async remote product builds" },
  { num: 3, slug: "remote-frontend-developer", name: "Remote Frontend Developer", desc: "responsive websites and UI polish" },
  { num: 4, slug: "frontend-developer-in-karachi", name: "Frontend Developer in Karachi", desc: "local and worldwide web builds" },
  { num: 5, slug: "react-dashboard-development", name: "React Dashboard Development", desc: "admin panels and data views" },
  { num: 6, slug: "landing-page-design", name: "Landing Page Design", desc: "focused conversion pages" },
  { num: 7, slug: "website-redesign", name: "Website Redesign", desc: "modernize slow or dated sites" },
  { num: 8, slug: "business-website-development", name: "Business Website Development", desc: "multi-page business websites" },
  { num: 9, slug: "remote-web-developer-for-startups", name: "Remote Web Developer for Startups", desc: "fast MVP and launch websites" },
  { num: 10, slug: "hire-remote-developer-in-pakistan", name: "Hire Remote Developer in Pakistan", desc: "direct remote collaboration" },
];

const CORE_10_SET = new Set(CORE_10_SERVICES.map((s) => s.slug));
const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "assets",
  "index",
  "sitemap",
  "sitemap.xml",
  "robots",
  "robots.txt",
  "llms",
  "llms.txt",
  "content-index",
  "content-index.json",
  "favicon.ico",
]);

const GUIDE_SLUGS = new Set([
  "how-much-does-a-business-website-cost",
  "how-much-does-a-landing-page-cost",
  "best-features-for-a-dentist-website",
  "website-vs-social-media-page-for-small-business",
  "how-to-hire-a-remote-react-developer",
]);

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(str) {
  return String(str ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(str) {
  return decodeHtmlEntities(String(str ?? "").replace(/<[^>]+>/g, " "));
}

export function normalizeSlug(raw) {
  return String(raw ?? "")
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function validatePageData(input) {
  const errors = [];
  const slug = normalizeSlug(input?.slug);
  const category = String(input?.category ?? "").trim();
  const heading = String(input?.heading ?? "").trim();
  const question = String(input?.question ?? "").trim();
  const answer = String(input?.answer ?? "").trim();
  const mainContent = String(input?.mainContent ?? "").trim();
  const currency = String(input?.currency ?? "USD").trim().toUpperCase().slice(0, 8) || "USD";
  const rawStatus = String(input?.status ?? "testing").trim().toLowerCase();
  const status = rawStatus === "live" ? "live" : rawStatus === "draft" ? "draft" : "testing";
  const testingPublishedAt =
    typeof input?.testingPublishedAt === "string" && input.testingPublishedAt.trim()
      ? input.testingPublishedAt.trim()
      : null;
  const mainPublishedAt =
    typeof input?.mainPublishedAt === "string" && input.mainPublishedAt.trim()
      ? input.mainPublishedAt.trim()
      : null;

  const priceMin = Number(input?.priceMin);
  const priceMax = Number(input?.priceMax);

  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    errors.push("Slug must use lowercase letters, numbers, and hyphens only (max 80 chars).");
  }
  if (RESERVED_SLUGS.has(slug)) {
    errors.push(`Slug "${slug}" is reserved and cannot be used.`);
  }
  if (!category || category.length < 2 || category.length > 60) {
    errors.push("Category is required (2–60 characters).");
  }
  if (!heading || heading.length < 3 || heading.length > 140) {
    errors.push("Heading (H1) is required (3–140 characters).");
  }
  if (!question || question.length < 5 || question.length > 220) {
    errors.push("Question is required (5–220 characters).");
  }
  if (!answer || answer.length < 15 || answer.length > 900) {
    errors.push("Direct answer is required (15–900 characters).");
  }
  if (!mainContent || mainContent.length < 20 || mainContent.length > 12000) {
    errors.push("Main content is required (20–12,000 characters).");
  }
  if (!Number.isFinite(priceMin) || !Number.isFinite(priceMax) || priceMin <= 0 || priceMax <= 0) {
    errors.push("Price range minimum and maximum must be valid positive numbers.");
  } else if (priceMin > priceMax) {
    errors.push("Minimum price must be less than or equal to maximum price.");
  } else if (priceMin === priceMax) {
    errors.push("Price must be a min–max range (maximum should be greater than minimum).");
  }

  const rawFeatures = Array.isArray(input?.features)
    ? input.features
    : String(input?.features ?? "").split(/\r?\n/);
  const features = rawFeatures
    .map((f) => String(f ?? "").trim())
    .filter(Boolean)
    .slice(0, 12);

  if (features.length < 1) {
    errors.push("Please add at least 1 feature.");
  }

  const rawFaqs = Array.isArray(input?.faqs) ? input.faqs : [];
  const faqs = rawFaqs
    .map((item) => ({
      question: String(item?.question ?? "").trim(),
      answer: String(item?.answer ?? "").trim(),
    }))
    .filter((item) => item.question && item.answer)
    .slice(0, 10);

  if (faqs.length < 1) {
    errors.push("Please add at least 1 FAQ question and answer pair.");
  }

  return {
    valid: errors.length === 0,
    errors,
    page: {
      slug,
      category,
      heading,
      question,
      answer,
      mainContent,
      priceMin,
      priceMax,
      currency,
      features,
      faqs,
      status,
      testingPublishedAt,
      mainPublishedAt,
      updatedAt: new Date().toISOString(),
    },
  };
}

function formatPriceRange(min, max, currency) {
  const c = String(currency || "USD").toUpperCase();
  const symbolMap = { USD: "$", EUR: "€", GBP: "£", PKR: "PKR ", AED: "AED " };
  const prefix = symbolMap[c] ?? `${c} `;
  const fmt = (n) => Number(n).toLocaleString("en-US");
  return `${prefix}${fmt(min)} – ${prefix}${fmt(max)}`;
}

function truncateMeta(text, maxLen = 158) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function buildClassicHeaderHtml() {
  const rows = CORE_10_SERVICES.map(
    (item) => `              <a href="/${item.slug}" class="niche-row">
                <span class="niche-num">${item.num}</span>
                <span class="niche-copy">
                  <span class="niche-name">${escapeHtml(item.name)}</span>
                  <span class="niche-desc">${escapeHtml(item.desc)}</span>
                </span>
              </a>`
  ).join("\n");

  return `<header class="site-header" id="site-header">
      <div class="header-inner">
        <div class="header-row">
          <a href="/" class="brand">
            <span class="brand-dot" aria-hidden="true"></span>
            <span>Emad Khan</span>
          </a>

          <nav class="main-nav" aria-label="Primary navigation">
            <a href="/" class="nav-link">Home</a>
            <button
              type="button"
              id="services-trigger"
              class="nav-link"
              aria-expanded="false"
              aria-haspopup="true"
              aria-controls="services-dropdown"
            >
              <span>Services</span>
              <svg class="nav-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M5.5 7.75L10 12.25L14.5 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
            <a href="/#work" class="nav-link">Projects</a>
            <a href="/#contact" class="nav-link">Contact</a>
          </nav>

          <div class="nav-actions">
            <a href="/#contact" class="btn btn-coral nav-cta-desktop">Start a Project</a>
            <button
              type="button"
              id="mobile-menu-trigger"
              class="mobile-menu-btn"
              aria-label="Toggle navigation menu"
              aria-expanded="false"
              aria-controls="mobile-nav-panel"
            >
              <svg id="mobile-icon-open" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <svg id="mobile-icon-close" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:none;">
                <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
            </button>
          </div>
        </div>

        <div id="services-dropdown" class="mega-dropdown" role="region" aria-label="Development services and hiring">
          <div class="mega-grid">
            <div>
              <div class="mega-top-row">
                <span class="mega-label">DEVELOPMENT SERVICES &amp; HIRING</span>
                <a href="/#services" class="mega-sublink">Overview on homepage</a>
              </div>
              <div class="niche-grid">
${rows}
              </div>
            </div>
            <div class="mega-feature">
              <div>
                <span class="mega-feature-kicker">Direct &amp; Remote</span>
                <h3>Have a project or role in mind?</h3>
                <p>Share your scope, pages, and timeline for a clear range estimate and honest delivery plan.</p>
              </div>
              <a href="/#contact" class="btn btn-coral" style="width: 100%;">Start a Project</a>
            </div>
          </div>
        </div>

        <nav id="mobile-nav-panel" class="mobile-panel" aria-label="Mobile navigation">
          <div class="mobile-stack">
            <a href="/" class="mobile-link">Home</a>
            <div class="mobile-expand-box">
              <button
                type="button"
                id="mobile-services-trigger"
                class="mobile-expand-btn"
                aria-expanded="false"
                aria-controls="mobile-services-list"
              >
                <span>Services</span>
                <svg class="nav-chevron" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M5.5 7.75L10 12.25L14.5 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
              <div id="mobile-services-list" class="mobile-niche-list">
                <span class="mega-label" style="margin: 4px 8px 6px;">DEVELOPMENT SERVICES &amp; HIRING</span>
${rows}
              </div>
            </div>
            <a href="/#work" class="mobile-link">Projects</a>
            <a href="/#contact" class="mobile-link">Contact</a>
            <div class="mobile-cta-wrap">
              <a href="/#contact" class="btn btn-coral" style="width: 100%;">Start a Project</a>
            </div>
          </div>
        </nav>
      </div>
    </header>`;
}

export function renderManagedPageHtml(page) {
  const canonical = `${SITE_BASE_URL}/${page.slug}`;
  const title = `${page.heading} | Emad Khan`;
  const metaDesc = truncateMeta(page.answer, 158);
  const priceRangeText = formatPriceRange(page.priceMin, page.priceMax, page.currency);

  const paragraphs = String(page.mainContent || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const bodyParagraphsHtml = (paragraphs.length ? paragraphs : [page.mainContent])
    .map((para) => `            <p class="prose-para">${escapeHtml(para).replace(/\n/g, "<br />")}</p>`)
    .join("\n");

  const featuresHtml = (page.features || [])
    .map(
      (feat, idx) => `            <article class="card">
              <span class="badge-num ${idx % 2 === 0 ? "tone-coral" : "tone-green"}">${String(idx + 1).padStart(2, "0")}</span>
              <h3>${escapeHtml(feat)}</h3>
            </article>`
    )
    .join("\n\n");

  const faqsHtml = (page.faqs || [])
    .map(
      (f, idx) => `            <details class="faq-item"${idx === 0 ? " open" : ""}>
              <summary>
                <span>${escapeHtml(f.question)}</span>
                <span class="faq-plus" aria-hidden="true">+</span>
              </summary>
              <p>${escapeHtml(f.answer)}</p>
            </details>`
    )
    .join("\n\n");

  const faqSchemaJson = JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: (page.faqs || []).map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.answer,
        },
      })),
    },
    null,
    2
  ).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(metaDesc)}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(metaDesc)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Emad Khan" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(metaDesc)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Poppins:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <script type="application/ld+json">
${faqSchemaJson}
    </script>
    <style>
      :root {
        --ivory: #fdf9f3;
        --surface-low: #f7f3ed;
        --surface-card: #ffffff;
        --green: #002e27;
        --green-mid: #14453d;
        --green-light: #c9fbef;
        --green-tint: #eaf3ef;
        --coral: #ff6d53;
        --coral-text: #ad321e;
        --coral-ink: #3f0300;
        --coral-tint: #ffede9;
        --coral-tint-ink: #650900;
        --ink: #1c1c18;
        --muted: #404846;
        --outline: #707976;
        --border: #c0c8c5;
        --font-display: "Playfair Display", Georgia, serif;
        --font-body: "Poppins", -apple-system, BlinkMacSystemFont, sans-serif;
      }

      *, *::before, *::after { box-sizing: border-box; }
      html { scroll-behavior: smooth; overflow-x: clip; }
      body {
        margin: 0;
        background: var(--ivory);
        color: var(--ink);
        font-family: var(--font-body);
        line-height: 1.65;
        overflow-x: clip;
        -webkit-font-smoothing: antialiased;
      }
      a { color: inherit; text-decoration: none; }
      img { max-width: 100%; display: block; }

      .container { width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 16px; }
      @media (min-width: 640px) { .container { padding: 0 24px; } }
      @media (min-width: 768px) { .container { padding: 0 28px; } }
      @media (min-width: 1024px) { .container { padding: 0 32px; } }

      .site-header {
        position: sticky;
        top: 0;
        z-index: 50;
        background: rgba(253, 249, 243, 0.96);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid rgba(192, 200, 197, 0.65);
      }
      .header-inner { position: relative; width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 16px; }
      @media (min-width: 640px) { .header-inner { padding: 0 24px; } }
      @media (min-width: 768px) { .header-inner { padding: 0 28px; } }
      @media (min-width: 1024px) { .header-inner { padding: 0 32px; } }

      .header-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 64px; }
      @media (min-width: 768px) { .header-row { height: 76px; } }
      .brand {
        display: inline-flex; align-items: center; gap: 8px;
        font-family: var(--font-display); font-size: 1.2rem; font-weight: 700;
        color: var(--green); letter-spacing: -0.02em; white-space: nowrap; flex-shrink: 0;
      }
      @media (min-width: 768px) { .brand { font-size: 1.32rem; } }
      .brand-dot { width: 10px; height: 10px; border-radius: 9999px; background: var(--coral); display: inline-block; flex-shrink: 0; }

      .main-nav { display: none; align-items: center; gap: 32px; }
      @media (min-width: 1024px) { .main-nav { display: flex; } }
      .nav-link {
        display: inline-flex; align-items: center; gap: 6px; padding: 8px 0;
        font-family: var(--font-body); font-size: 0.92rem; font-weight: 500;
        color: var(--muted); white-space: nowrap; border: 0; background: transparent;
        cursor: pointer; transition: color 180ms ease;
      }
      .nav-link:hover, .nav-link[aria-expanded="true"] { color: var(--green); font-weight: 600; }
      .nav-chevron { width: 14px; height: 14px; transition: transform 200ms ease; flex-shrink: 0; }
      .nav-link[aria-expanded="true"] .nav-chevron, .mobile-expand-btn[aria-expanded="true"] .nav-chevron { transform: rotate(180deg); }

      .nav-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
      .mobile-menu-btn {
        display: inline-flex; align-items: center; justify-content: center;
        width: 40px; height: 40px; border-radius: 9999px;
        border: 1px solid rgba(192, 200, 197, 0.7); background: var(--surface-low);
        color: var(--green); cursor: pointer; flex-shrink: 0;
      }
      .mobile-menu-btn:hover { background: var(--green-tint); }
      @media (min-width: 1024px) { .mobile-menu-btn { display: none; } }

      .btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        padding: 12px 18px; min-height: 44px; max-width: 100%; border-radius: 9999px;
        font-family: var(--font-body); font-size: 0.88rem; font-weight: 600; line-height: 1.3;
        text-align: center; white-space: normal; cursor: pointer;
        transition: transform 180ms ease, background-color 180ms ease, box-shadow 180ms ease;
      }
      @media (min-width: 640px) { .btn { padding: 12px 24px; font-size: 0.9rem; white-space: nowrap; } }
      .btn-coral { background: var(--coral); color: var(--coral-ink); }
      .btn-coral:hover { opacity: 0.94; transform: translateY(-1px); box-shadow: 0 8px 20px rgba(255, 109, 83, 0.28); }
      .btn-primary { background: var(--green); color: #ffffff; }
      .btn-primary:hover { background: var(--green-mid); transform: translateY(-1px); }
      .btn-outline { border: 1.5px solid var(--green); color: var(--green); background: transparent; }
      .btn-outline:hover { background: var(--green-tint); }
      .btn-light-outline { border: 1.5px solid rgba(255, 255, 255, 0.45); color: #ffffff; background: transparent; }
      .btn-light-outline:hover { background: rgba(255, 255, 255, 0.12); border-color: #ffffff; }

      .btn.nav-cta-desktop { display: none; padding: 10px 20px; min-height: 40px; font-size: 0.88rem; white-space: nowrap; }
      @media (min-width: 1024px) { .btn.nav-cta-desktop { display: inline-flex; } }

      .mega-dropdown {
        display: none; position: absolute; left: 16px; right: 16px; top: calc(100% + 8px);
        background: var(--ivory); border: 1px solid var(--border); border-radius: 24px;
        box-shadow: 0 24px 60px rgba(0, 46, 39, 0.16); padding: 24px; z-index: 60;
      }
      @media (min-width: 1024px) { .mega-dropdown { left: 32px; right: 32px; } .mega-dropdown.is-open { display: block; } }
      .mega-grid { display: grid; grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr); gap: 24px; align-items: stretch; }
      .mega-top-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 12px 6px; }
      .mega-label { display: block; font-size: 0.74rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--coral-text); }
      .mega-sublink { font-size: 0.78rem; font-weight: 600; color: var(--green); text-decoration: underline; text-underline-offset: 3px; }
      .niche-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 12px; }
      .niche-row { display: flex; align-items: flex-start; gap: 12px; padding: 10px 12px; border-radius: 14px; transition: background-color 180ms ease, color 180ms ease; min-width: 0; }
      .niche-row:hover { background: var(--green); color: var(--ivory); }
      .niche-num { width: 28px; height: 28px; border-radius: 9999px; background: var(--green-tint); color: var(--green); font-size: 0.75rem; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px; }
      .niche-row:hover .niche-num { background: var(--coral); color: var(--coral-ink); }
      .niche-copy { display: flex; flex-direction: column; min-width: 0; }
      .niche-name { font-size: 0.9rem; font-weight: 600; color: var(--green); line-height: 1.3; }
      .niche-desc { font-size: 0.78rem; color: var(--muted); line-height: 1.35; }
      .niche-row:hover .niche-name { color: var(--ivory); }
      .niche-row:hover .niche-desc { color: var(--green-light); }
      .mega-feature { border-radius: 18px; background: var(--green); color: #ffffff; padding: 24px; display: flex; flex-direction: column; justify-content: space-between; gap: 18px; }
      .mega-feature-kicker { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--coral); display: block; margin-bottom: 8px; }
      .mega-feature h3 { font-family: var(--font-display); font-size: 1.45rem; line-height: 1.25; margin: 0 0 10px; color: #ffffff; }
      .mega-feature p { margin: 0; font-size: 0.85rem; color: var(--green-light); line-height: 1.55; }

      .mobile-panel { display: none; padding: 10px 0 16px; border-top: 1px solid rgba(192, 200, 197, 0.65); max-height: calc(100dvh - 70px); overflow-y: auto; }
      .mobile-panel.is-open { display: block; }
      @media (min-width: 1024px) { .mobile-panel.is-open { display: none; } }
      .mobile-stack { display: flex; flex-direction: column; gap: 6px; }
      .mobile-link { display: block; padding: 10px 14px; border-radius: 12px; font-size: 0.92rem; font-weight: 600; color: var(--green); }
      .mobile-link:hover { background: var(--green-tint); }
      .mobile-expand-box { border-radius: 14px; border: 1px solid rgba(192, 200, 197, 0.85); background: rgba(234, 243, 239, 0.45); overflow: hidden; }
      .mobile-expand-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border: 0; background: transparent; font-family: var(--font-body); font-size: 0.92rem; font-weight: 600; color: var(--green); cursor: pointer; }
      .mobile-niche-list { display: none; padding: 8px; border-top: 1px solid rgba(192, 200, 197, 0.6); background: var(--ivory); flex-direction: column; gap: 4px; }
      .mobile-niche-list.is-open { display: flex; }
      .mobile-cta-wrap { padding-top: 10px; margin-top: 6px; border-top: 1px solid rgba(192, 200, 197, 0.6); }

      section { padding: 48px 0; }
      @media (min-width: 768px) { section { padding: 72px 0; } }
      .band-low { background: var(--surface-low); }

      .micro-label { display: inline-block; font-size: 0.74rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--coral-text); margin-bottom: 10px; }
      .hero { padding: 40px 0 48px; }
      @media (min-width: 768px) { .hero { padding: 64px 0 76px; } }
      h1 {
        font-family: var(--font-display);
        font-size: clamp(1.95rem, 8vw, 2.6rem);
        line-height: 1.12; letter-spacing: -0.02em; color: var(--green);
        margin: 0 0 18px; overflow-wrap: break-word;
      }
      @media (min-width: 768px) { h1 { font-size: clamp(2.55rem, 4.4vw, 3.6rem); line-height: 1.08; } }

      .answer-box {
        background: var(--surface-card);
        border: 1.5px solid rgba(0, 46, 39, 0.16);
        border-left: 5px solid var(--coral);
        border-radius: 20px;
        padding: 22px 20px;
        margin: 20px 0 26px;
        box-shadow: 0 14px 32px rgba(0, 46, 39, 0.05);
      }
      @media (min-width: 768px) { .answer-box { padding: 28px 30px; border-radius: 24px; } }
      .answer-question {
        font-family: var(--font-display);
        font-size: clamp(1.2rem, 4.5vw, 1.5rem);
        color: var(--green);
        margin: 0 0 10px;
        line-height: 1.25;
      }
      .answer-text { margin: 0; color: var(--ink); font-size: 0.98rem; line-height: 1.7; }
      @media (min-width: 768px) { .answer-text { font-size: 1.04rem; } }

      .hero-actions { display: flex; flex-direction: column; gap: 10px; }
      .hero-actions .btn { width: 100%; }
      @media (min-width: 640px) { .hero-actions { flex-direction: row; flex-wrap: wrap; gap: 12px; } .hero-actions .btn { width: auto; } }

      .prose-wrap { max-width: 78ch; display: grid; gap: 16px; }
      .prose-para { margin: 0; color: var(--muted); font-size: 0.98rem; line-height: 1.78; }
      @media (min-width: 768px) { .prose-para { font-size: 1.02rem; } }

      .section-head { max-width: 680px; margin-bottom: 26px; }
      @media (min-width: 768px) { .section-head { margin-bottom: 36px; } }
      .section-head h2 { font-family: var(--font-display); font-size: clamp(1.55rem, 6vw, 2.05rem); line-height: 1.18; color: var(--green); margin: 0 0 10px; }
      @media (min-width: 768px) { .section-head h2 { font-size: clamp(1.85rem, 3.2vw, 2.5rem); } }
      .section-head p { margin: 0; color: var(--muted); font-size: 0.95rem; }

      .grid-2-3 { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
      @media (min-width: 680px) { .grid-2-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; } }
      @media (min-width: 1024px) { .grid-2-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; } }

      .grid-4 { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
      @media (min-width: 640px) { .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; } }
      @media (min-width: 1024px) { .grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; } }

      .card { background: var(--surface-card); border: 1px solid rgba(192, 200, 197, 0.7); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
      @media (min-width: 768px) { .card { border-radius: 22px; padding: 24px; } }
      .card h3 { font-family: var(--font-display); font-size: 1.14rem; line-height: 1.3; color: var(--green); margin: 0; overflow-wrap: break-word; }
      .card p { margin: 0; font-size: 0.92rem; color: var(--muted); }

      .badge-num { width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.82rem; }
      .tone-coral { background: var(--coral-tint); color: var(--coral-tint-ink); }
      .tone-green { background: var(--green-tint); color: var(--green); }

      .pricing-box {
        background: var(--surface-card); border: 1.5px solid rgba(0, 46, 39, 0.16);
        border-radius: 24px; padding: 24px 20px; display: grid;
        grid-template-columns: minmax(0, 1fr); gap: 24px; align-items: center;
      }
      @media (min-width: 860px) { .pricing-box { grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr); padding: 40px; border-radius: 28px; } }
      .price-figure { font-family: var(--font-display); font-size: clamp(1.7rem, 6.8vw, 2.3rem); line-height: 1.14; color: var(--green); margin: 0 0 12px; }
      @media (min-width: 768px) { .price-figure { font-size: clamp(2.1rem, 4vw, 2.8rem); } }
      .price-panel { background: var(--surface-low); border-radius: 20px; padding: 22px; display: flex; flex-direction: column; gap: 14px; }

      .faq-list { display: grid; gap: 12px; max-width: 820px; }
      details.faq-item { background: var(--surface-card); border: 1px solid rgba(192, 200, 197, 0.75); border-radius: 18px; padding: 16px 20px; }
      details.faq-item summary { list-style: none; cursor: pointer; font-family: var(--font-display); font-size: 1.06rem; font-weight: 600; color: var(--green); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      details.faq-item summary::-webkit-details-marker { display: none; }
      .faq-plus { width: 28px; height: 28px; border-radius: 9999px; background: var(--surface-low); color: var(--green); display: inline-flex; align-items: center; justify-content: center; font-family: var(--font-body); font-weight: 600; flex-shrink: 0; transition: transform 180ms ease; }
      details.faq-item[open] .faq-plus { transform: rotate(45deg); background: var(--coral-tint); color: var(--coral-tint-ink); }
      details.faq-item p { margin: 12px 0 0; color: var(--muted); font-size: 0.94rem; }

      .cta-banner { background: var(--green); color: #ffffff; border-radius: 24px; padding: 28px 22px; display: flex; flex-direction: column; gap: 20px; }
      @media (min-width: 860px) { .cta-banner { flex-direction: row; align-items: center; justify-content: space-between; padding: 48px; border-radius: 28px; } }
      .cta-banner h2 { font-family: var(--font-display); font-size: clamp(1.5rem, 5vw, 2.25rem); line-height: 1.2; margin: 0 0 8px; color: #ffffff; }
      .cta-banner p { margin: 0; color: var(--green-light); max-width: 56ch; font-size: 0.94rem; }
      .cta-actions { display: flex; flex-direction: column; gap: 10px; width: 100%; }
      .cta-actions .btn { width: 100%; }
      @media (min-width: 640px) { .cta-actions { flex-direction: row; flex-wrap: wrap; gap: 12px; width: auto; flex-shrink: 0; } .cta-actions .btn { width: auto; } }

      .site-footer { background: var(--green); color: #ffffff; padding: 44px 0 34px; margin-top: 16px; }
      .footer-top { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; padding-bottom: 28px; border-bottom: 1px solid var(--green-mid); }
      @media (min-width: 768px) { .footer-top { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr); } }
      .footer-title { font-family: var(--font-display); font-size: 1.32rem; margin: 0 0 8px; }
      .footer-muted { color: var(--green-light); font-size: 0.9rem; margin: 0; }
      .footer-col { display: flex; flex-direction: column; gap: 8px; }
      .footer-col-label { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: var(--green-light); margin-bottom: 4px; }
      .footer-col a { font-size: 0.9rem; color: #ffffff; width: fit-content; }
      .footer-col a:hover { color: var(--coral); }
      .footer-bottom { padding-top: 20px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; font-size: 0.84rem; color: var(--green-light); }
    </style>
  </head>
  <body>
    ${buildClassicHeaderHtml()}

    <main>
      <section class="hero">
        <div class="container">
          <span class="micro-label">${escapeHtml(page.category)}</span>
          <h1>${escapeHtml(page.heading)}</h1>

          <div class="answer-box">
            <h2 class="answer-question">${escapeHtml(page.question)}</h2>
            <p class="answer-text">${escapeHtml(page.answer)}</p>
          </div>

          <div class="hero-actions">
            <a href="/#contact" class="btn btn-primary">Start a Project</a>
            <a href="#features" class="btn btn-outline">See Included Features</a>
          </div>
        </div>
      </section>

      <section id="overview" class="band-low">
        <div class="container">
          <div class="section-head">
            <span class="micro-label">Overview</span>
            <h2>Practical scope and honest execution.</h2>
          </div>
          <div class="prose-wrap">
${bodyParagraphsHtml}
          </div>
        </div>
      </section>

      <section id="features">
        <div class="container">
          <div class="section-head">
            <span class="micro-label">Key Deliverables</span>
            <h2>What is included in this build.</h2>
            <p>Clean, responsive layouts built from Karachi for clients working remotely worldwide.</p>
          </div>
          <div class="grid-2-3">
${featuresHtml}
          </div>
        </div>
      </section>

      <section id="pricing" class="band-low">
        <div class="container">
          <div class="pricing-box">
            <div>
              <span class="micro-label">Estimated Price Range</span>
              <h2 class="price-figure">${escapeHtml(priceRangeText)}</h2>
              <p style="margin: 0; color: var(--muted);">
                Final pricing depends on page count, custom interactions, and timeline. Every build is confirmed clearly in writing before work starts.
              </p>
            </div>
            <div class="price-panel">
              <span class="micro-label" style="margin-bottom: 0;">Flexible Collaboration</span>
              <p style="margin: 0; font-size: 0.92rem; color: var(--muted);">
                Work directly on clear milestones or hire with built-in escrow protection via Upwork.
              </p>
              <a href="/#contact" class="btn btn-primary" style="width: 100%;">Request Your Exact Quote</a>
              <a href="${UPWORK_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="width: 100%;">View Profile on Upwork</a>
            </div>
          </div>
        </div>
      </section>

      <section id="process">
        <div class="container">
          <div class="section-head">
            <span class="micro-label">How We Build</span>
            <h2>Four clear steps from brief to launch.</h2>
          </div>
          <div class="grid-4">
            <article class="card">
              <span class="badge-num tone-coral">01</span>
              <h3>Discover</h3>
              <p>We review your goals, content, target devices, and confirm an honest scope and price range.</p>
            </article>
            <article class="card">
              <span class="badge-num tone-green">02</span>
              <h3>Design</h3>
              <p>I structure clean, legible layouts optimized for both mobile visitors and desktop clarity.</p>
            </article>
            <article class="card">
              <span class="badge-num tone-coral">03</span>
              <h3>Develop</h3>
              <p>Pages are built cleanly for fast loading with a live staging preview so you review early.</p>
            </article>
            <article class="card">
              <span class="badge-num tone-green">04</span>
              <h3>Launch</h3>
              <p>After testing forms, links, and narrow phone widths, we connect your domain and go live.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="faq" class="band-low">
        <div class="container">
          <div class="section-head">
            <span class="micro-label">FAQ</span>
            <h2>Common questions before getting started.</h2>
          </div>
          <div class="faq-list">
${faqsHtml}
          </div>
        </div>
      </section>

      <section style="padding-top: 16px;">
        <div class="container">
          <div class="cta-banner">
            <div>
              <h2>Ready to discuss your project?</h2>
              <p>Share your requirements for a clear plan and honest range quote — or hire me with protected milestones on Upwork.</p>
            </div>
            <div class="cta-actions">
              <a href="/#contact" class="btn btn-light-outline">Contact Me</a>
              <a href="${UPWORK_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-coral">Hire me on Upwork</a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-top">
          <div>
            <p class="footer-title">Emad Khan</p>
            <p class="footer-muted">
              Frontend &amp; React developer based in Karachi, Pakistan —
              building business websites, web apps, and dashboards for clients worldwide.
            </p>
          </div>
          <div class="footer-col">
            <span class="footer-col-label">Portfolio</span>
            <a href="/">Home</a>
            <a href="/#work">Selected Work</a>
            <a href="/#services">Services</a>
            <a href="/#contact">Contact</a>
          </div>
          <div class="footer-col">
            <span class="footer-col-label">Direct</span>
            <a href="mailto:emadkhan.yousufzai@gmail.com">emadkhan.yousufzai@gmail.com</a>
            <a href="${UPWORK_URL}" target="_blank" rel="noopener noreferrer">Upwork Profile</a>
            <a href="https://www.linkedin.com/in/emaddkhan/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="https://github.com/emaddkhan" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 Emad Khan. All rights reserved.</span>
          <span>${escapeHtml(page.heading)}</span>
        </div>
      </div>
    </footer>

    <script>
      (function () {
        var header = document.getElementById("site-header");
        var servicesBtn = document.getElementById("services-trigger");
        var servicesMenu = document.getElementById("services-dropdown");
        var mobileTrigger = document.getElementById("mobile-menu-trigger");
        var mobilePanel = document.getElementById("mobile-nav-panel");
        var mobileIconOpen = document.getElementById("mobile-icon-open");
        var mobileIconClose = document.getElementById("mobile-icon-close");
        var mobileServicesBtn = document.getElementById("mobile-services-trigger");
        var mobileServicesList = document.getElementById("mobile-services-list");

        function setServicesMenu(open) {
          if (!servicesBtn || !servicesMenu) return;
          servicesBtn.setAttribute("aria-expanded", open ? "true" : "false");
          servicesMenu.classList.toggle("is-open", open);
        }
        function setMobile(open) {
          if (!mobileTrigger || !mobilePanel) return;
          mobileTrigger.setAttribute("aria-expanded", open ? "true" : "false");
          mobilePanel.classList.toggle("is-open", open);
          if (mobileIconOpen) mobileIconOpen.style.display = open ? "none" : "block";
          if (mobileIconClose) mobileIconClose.style.display = open ? "block" : "none";
        }
        function setMobileServices(open) {
          if (!mobileServicesBtn || !mobileServicesList) return;
          mobileServicesBtn.setAttribute("aria-expanded", open ? "true" : "false");
          mobileServicesList.classList.toggle("is-open", open);
        }

        if (servicesBtn && servicesMenu) {
          servicesBtn.addEventListener("click", function () { setServicesMenu(!servicesMenu.classList.contains("is-open")); });
          servicesMenu.querySelectorAll("a").forEach(function (link) { link.addEventListener("click", function () { setServicesMenu(false); }); });
        }
        if (mobileTrigger && mobilePanel) {
          mobileTrigger.addEventListener("click", function () { setMobile(!mobilePanel.classList.contains("is-open")); });
          mobilePanel.querySelectorAll("a").forEach(function (link) { link.addEventListener("click", function () { setMobile(false); }); });
        }
        if (mobileServicesBtn && mobileServicesList) {
          mobileServicesBtn.addEventListener("click", function () { setMobileServices(!mobileServicesList.classList.contains("is-open")); });
        }
        document.addEventListener("click", function (event) {
          if (header && !header.contains(event.target)) { setServicesMenu(false); setMobile(false); }
        });
        document.addEventListener("keydown", function (event) {
          if (event.key === "Escape") {
            if (servicesMenu && servicesMenu.classList.contains("is-open")) { setServicesMenu(false); if (servicesBtn) servicesBtn.focus(); }
            if (mobilePanel && mobilePanel.classList.contains("is-open")) { setMobile(false); if (mobileTrigger) mobileTrigger.focus(); }
          }
        });
      })();
    </script>
  </body>
</html>
`;
}

function inferCategory(slug) {
  if (slug.startsWith("websites-for-")) return "Websites for";
  if (GUIDE_SLUGS.has(slug) || slug.startsWith("how-") || slug.startsWith("best-") || slug.includes("-vs-")) return "Guides";
  if (
    slug.startsWith("hire-") ||
    slug.startsWith("remote-") ||
    slug.startsWith("freelance-") ||
    slug.includes("-in-karachi") ||
    slug.includes("-in-lahore") ||
    slug.includes("-in-islamabad") ||
    slug.includes("-in-pakistan")
  ) {
    return "Hire";
  }
  return "Services";
}

function extractStaticPageInfo(slug, html) {
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const metaMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const introMatch =
    html.match(/<p class="answer-text">([\s\S]*?)<\/p>/i) ||
    html.match(/<p class="hero-intro">([\s\S]*?)<\/p>/i);
  const questionMatch = html.match(/<h2 class="answer-question">([\s\S]*?)<\/h2>/i);
  const priceMatch = html.match(/<h2 class="price-figure">([\s\S]*?)<\/h2>/i);
  const microMatch = html.match(/<span class="micro-label">([\s\S]*?)<\/span>/i);

  const faqs = [];
  const faqRegex = /<details class="faq-item"[^>]*>[\s\S]*?<summary>\s*<span>([\s\S]*?)<\/span>[\s\S]*?<\/summary>\s*<p>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = faqRegex.exec(html)) !== null) {
    faqs.push({
      question: stripTags(m[1]),
      answer: stripTags(m[2]),
    });
  }

  const features = [];
  const featSec = html.match(/<section id="features"[\s\S]*?<\/section>/i)?.[0] || "";
  const featRegex = /<article class="card">[\s\S]*?<h3>([\s\S]*?)<\/h3>/gi;
  let fm;
  while ((fm = featRegex.exec(featSec)) !== null) {
    features.push(stripTags(fm[1]));
  }

  const firstQuestion = questionMatch ? stripTags(questionMatch[1]) : faqs[0]?.question || "";
  const firstAnswer = introMatch ? stripTags(introMatch[1]) : faqs[0]?.answer || "";

  return {
    slug,
    url: `${SITE_BASE_URL}/${slug}`,
    category: inferCategory(slug),
    microLabel: microMatch ? stripTags(microMatch[1]) : "",
    title: titleMatch ? stripTags(titleMatch[1]) : slug,
    heading: h1Match ? stripTags(h1Match[1]) : slug,
    metaDescription: metaMatch ? decodeHtmlEntities(metaMatch[1]) : "",
    question: firstQuestion,
    answer: firstAnswer,
    priceText: priceMatch ? stripTags(priceMatch[1]) : "",
    features,
    faqs,
    source: "static",
    status: "published",
  };
}

function readManagedPages() {
  if (!fs.existsSync(CONTENT_FILE)) return [];
  const raw = fs.readFileSync(CONTENT_FILE, "utf8").trim();
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

function getPriority(slug, category) {
  if (slug === "") return "1.0";
  if (CORE_10_SET.has(slug)) return "0.9";
  if (category === "Guides" || GUIDE_SLUGS.has(slug)) return "0.7";
  return "0.8";
}

function buildSitemapXml(entries) {
  const urls = entries
    .filter((item) => item.slug !== "admin")
    .map((item) => {
      const loc = item.slug ? `${SITE_BASE_URL}/${item.slug}` : `${SITE_BASE_URL}/`;
      const priority = getPriority(item.slug, item.category);
      return `  <url>\n    <loc>${loc}</loc>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function buildLlmsTxt(entries) {
  const byCategory = {
    "Core Services & Hiring": [],
    "Websites by Industry": [],
    "Development Services": [],
    "Remote & Hiring Pages": [],
    "Guides & Pricing": [],
    "Additional Pages": [],
  };

  for (const item of entries) {
    if (!item.slug || item.slug === "admin") continue;
    const line = `- [${item.heading}](${SITE_BASE_URL}/${item.slug}): ${item.metaDescription || item.answer || item.title}`;
    if (CORE_10_SET.has(item.slug)) {
      byCategory["Core Services & Hiring"].push(line);
    } else if (item.category === "Websites for" || item.slug.startsWith("websites-for-")) {
      byCategory["Websites by Industry"].push(line);
    } else if (item.category === "Guides") {
      byCategory["Guides & Pricing"].push(line);
    } else if (item.category === "Hire") {
      byCategory["Remote & Hiring Pages"].push(line);
    } else if (item.category === "Services") {
      byCategory["Development Services"].push(line);
    } else {
      byCategory["Additional Pages"].push(line);
    }
  }

  const sections = Object.entries(byCategory)
    .filter(([, list]) => list.length > 0)
    .map(([title, list]) => `## ${title}\n${list.join("\n")}`)
    .join("\n\n");

  return `# Emad Khan — Frontend & React Developer Portfolio

> Emad Khan is a Karachi-based Frontend & React developer working remotely with businesses, startups, and teams worldwide to design and develop fast business websites, landing pages, redesigns, and interactive React dashboards.

- Homepage: ${SITE_BASE_URL}/
- Upwork Profile: ${UPWORK_URL}
- Email: emadkhan.yousufzai@gmail.com

${sections}
`;
}

export function generateAllPages() {
  const managedPages = readManagedPages();
  const managedMap = new Map();
  let generatedCount = 0;

  // (b) Generate static HTML for every published entry in content/pages.json
  for (const rawPage of managedPages) {
    const check = validatePageData(rawPage);
    if (!check.valid) {
      console.warn(`[generate-pages] Skipping invalid entry "${rawPage?.slug}": ${check.errors.join("; ")}`);
      continue;
    }
    const page = { ...check.page, updatedAt: rawPage.updatedAt || check.page.updatedAt };
    managedMap.set(page.slug, page);

    if (page.status === "testing" || page.status === "live" || page.status === "published") {
      const targetDir = path.resolve(PUBLIC_DIR, page.slug);
      if (!targetDir.startsWith(PUBLIC_DIR + path.sep)) {
        throw new Error(`Unsafe target directory rejected for slug: ${page.slug}`);
      }
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, "index.html"), renderManagedPageHtml(page), "utf8");
      generatedCount++;
    }
  }

  // (a) Scan existing public/*/index.html (excluding admin & assets) WITHOUT rewriting existing files
  const scannedEntries = [
    {
      slug: "",
      url: `${SITE_BASE_URL}/`,
      category: "Home",
      microLabel: "Portfolio Homepage",
      title: "Emad Khan | Frontend & React Developer",
      heading: "Emad Khan — Frontend & React Developer",
      metaDescription: "Frontend & React developer based in Karachi, Pakistan building fast business websites, landing pages, and React web apps remotely for clients worldwide.",
      question: "What services does Emad Khan offer?",
      answer: "Custom business websites, landing pages, website redesigns, and interactive React dashboards built remotely from Karachi.",
      priceText: "",
      features: [],
      faqs: [],
      source: "homepage",
      status: "published",
    },
  ];

  const dirEntries = fs
    .readdirSync(PUBLIC_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "admin" && d.name !== "assets")
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));

  for (const slug of dirEntries) {
    const htmlPath = path.join(PUBLIC_DIR, slug, "index.html");
    if (!fs.existsSync(htmlPath)) continue;
    const html = fs.readFileSync(htmlPath, "utf8");
    const extracted = extractStaticPageInfo(slug, html);
    const managed = managedMap.get(slug);
    if (managed) {
      scannedEntries.push({
        ...extracted,
        category: managed.category,
        heading: managed.heading,
        question: managed.question,
        answer: managed.answer,
        mainContent: managed.mainContent,
        priceMin: managed.priceMin,
        priceMax: managed.priceMax,
        currency: managed.currency,
        priceText: formatPriceRange(managed.priceMin, managed.priceMax, managed.currency),
        features: managed.features,
        faqs: managed.faqs,
        status: managed.status,
        testingPublishedAt: managed.testingPublishedAt || null,
        mainPublishedAt: managed.mainPublishedAt || null,
        updatedAt: managed.updatedAt,
        source: "dashboard",
      });
    } else {
      scannedEntries.push(extracted);
    }
  }

  // Write public/content-index.json
  const indexPayload = {
    generatedAt: new Date().toISOString(),
    totalPages: scannedEntries.length,
    pages: scannedEntries,
  };
  fs.writeFileSync(path.join(PUBLIC_DIR, "content-index.json"), JSON.stringify(indexPayload, null, 2) + "\n", "utf8");

  // (c) Rebuild public/sitemap.xml & public/llms.txt (never /admin, never touch robots.txt)
  fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), buildSitemapXml(scannedEntries), "utf8");
  fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), buildLlmsTxt(scannedEntries), "utf8");

  return {
    totalIndexed: scannedEntries.length,
    generatedManaged: generatedCount,
    sitemapUrls: scannedEntries.length,
  };
}

// Run when invoked directly via CLI (`node scripts/generate-pages.mjs`)
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = generateAllPages();
  console.log(
    `[generate-pages] Indexed ${result.totalIndexed} pages, generated ${result.generatedManaged} dashboard pages, updated sitemap.xml (${result.sitemapUrls} URLs) & llms.txt.`
  );
}

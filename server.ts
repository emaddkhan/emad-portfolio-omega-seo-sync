import "dotenv/config";
import crypto from "crypto";
import fs from "fs";
import express from "express";
import type { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { generateAllPages } from "./scripts/generate-pages.mjs";
import {
  COOKIE_NAME,
  MAIN_SETUP_ERROR_MESSAGE,
  SETUP_ERROR_MESSAGE,
  SITE_BASE_URL,
  parseCookies,
  safeEqual,
  signSession,
  validatePageInput,
  verifyCsrfRequest,
  verifySession,
} from "./api/_lib.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";
const RUNTIME_PREVIEW_SECRET = crypto.randomBytes(32).toString("hex");
const CONTENT_PAGES_PATH = path.join(__dirname, "content", "pages.json");
const CONTENT_INDEX_PATH = path.join(__dirname, "public", "content-index.json");

interface InquiryRecord {
  referenceId: string;
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  timeline: string;
  details: string;
  receivedAt: string;
}

const submittedInquiries: InquiryRecord[] = [];

function getSigningSecret(): string {
  if (process.env.ADMIN_SECRET) {
    return process.env.ADMIN_SECRET;
  }
  return isProduction ? "" : RUNTIME_PREVIEW_SECRET;
}

function isSecureRequest(req: Request): boolean {
  const proto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  return Boolean(req.secure || proto === "https");
}

function writeAdminCookie(req: Request, res: Response, token: string): void {
  const maxAge = 60 * 60 * 12;
  const attrs = isSecureRequest(req)
    ? `Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${maxAge}`
    : `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${encodeURIComponent(token)}; ${attrs}`);
}

function clearAdminCookie(req: Request, res: Response): void {
  const attrs = isSecureRequest(req)
    ? "Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0"
    : "Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${attrs}`);
}

function readAdminSession(req: Request): { role?: string; exp?: number } | null {
  const secret = getSigningSecret();
  if (!secret) return null;
  const cookies = parseCookies(req) as Record<string, string>;
  return verifySession(cookies[COOKIE_NAME], secret);
}

function readJsonFileSafe<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get("/api/login", (req: Request, res: Response) => {
    const hasPassword = Boolean(process.env.ADMIN_PASSWORD);
    const hasSecret = Boolean(process.env.ADMIN_SECRET);
    const hasGithub = Boolean(process.env.GITHUB_TOKEN);
    const hasMainRepo = Boolean(process.env.GITHUB_REPO_MAIN);
    const session = readAdminSession(req);
    const previewAvailable = !isProduction && !hasPassword;

    res.setHeader("Cache-Control", "no-store");
    res.json({
      authenticated: Boolean(session),
      mode: session?.role === "preview" || previewAvailable ? "preview" : "live",
      previewAvailable,
      configured: hasPassword && hasSecret && hasGithub,
      envStatus: { hasPassword, hasSecret, hasGithub, hasMainRepo },
    });
  });

  app.post("/api/login", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    if (!verifyCsrfRequest(req)) {
      res.status(403).json({ error: "Invalid request origin." });
      return;
    }

    const hasPassword = Boolean(process.env.ADMIN_PASSWORD);
    const hasSecret = Boolean(process.env.ADMIN_SECRET);
    const hasGithub = Boolean(process.env.GITHUB_TOKEN);
    const body = req.body ?? {};

    if (!hasPassword) {
      if (!isProduction && body.previewMode === true) {
        const token = signSession(
          {
            role: "preview",
            iat: Date.now(),
            exp: Date.now() + 1000 * 60 * 60 * 12,
          },
          getSigningSecret()
        );
        writeAdminCookie(req, res, token);
        res.json({
          ok: true,
          mode: "preview",
          hasGithub: false,
          message:
            "Preview Mode active — saves and generates static pages locally for testing only. Configure ADMIN_PASSWORD, ADMIN_SECRET, and GITHUB_TOKEN on Vercel for live publishing.",
        });
        return;
      }

      res.status(503).json({ error: SETUP_ERROR_MESSAGE });
      return;
    }

    if (isProduction && !hasSecret) {
      res.status(503).json({ error: SETUP_ERROR_MESSAGE });
      return;
    }

    const password = typeof body.password === "string" ? body.password : "";
    if (!password || !safeEqual(password, process.env.ADMIN_PASSWORD)) {
      res.status(401).json({ error: "Invalid admin password." });
      return;
    }

    const token = signSession(
      {
        role: "admin",
        iat: Date.now(),
        exp: Date.now() + 1000 * 60 * 60 * 12,
      },
      getSigningSecret()
    );
    writeAdminCookie(req, res, token);
    res.json({
      ok: true,
      mode: hasGithub ? "live" : "preview",
      hasGithub,
      message: hasGithub
        ? "Signed in to Content Dashboard."
        : "Signed in locally (preview publish only until Vercel env vars are configured).",
    });
  });

  app.post("/api/logout", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    if (!verifyCsrfRequest(req)) {
      res.status(403).json({ error: "Invalid request origin." });
      return;
    }
    clearAdminCookie(req, res);
    res.json({ ok: true });
  });

  app.get("/api/pages", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const session = readAdminSession(req);
    if (!session) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    if (!fs.existsSync(CONTENT_INDEX_PATH)) {
      generateAllPages();
    }

    const indexData = readJsonFileSafe<{ pages?: Array<Record<string, unknown>> }>(CONTENT_INDEX_PATH, {
      pages: [],
    });
    const managedPages = readJsonFileSafe<Array<Record<string, unknown>>>(CONTENT_PAGES_PATH, []);
    const indexedPages = Array.isArray(indexData?.pages) ? indexData.pages : [];

    const mergedMap = new Map<string, Record<string, unknown>>();
    for (const item of indexedPages) {
      mergedMap.set(String(item.slug ?? ""), item);
    }
    for (const m of managedPages) {
      const slug = String(m.slug ?? "");
      const existing = mergedMap.get(slug) || {};
      mergedMap.set(slug, {
        ...existing,
        ...m,
        title: `${String(m.heading ?? "")} | Emad Khan`,
        source: "dashboard",
      });
    }

    res.json({
      ok: true,
      mode: session.role === "preview" || !process.env.GITHUB_TOKEN ? "preview" : "live",
      source: "preview-local",
      hasMainRepo: Boolean(process.env.GITHUB_REPO_MAIN),
      managedPages,
      pages: Array.from(mergedMap.values()),
    });
  });

  app.post("/api/publish", (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    if (!verifyCsrfRequest(req)) {
      res.status(403).json({ error: "Invalid request origin." });
      return;
    }

    const session = readAdminSession(req);
    if (!session) {
      res.status(401).json({ error: "Authentication required. Please sign in again." });
      return;
    }

    const body = req.body ?? {};
    const rawTarget = typeof body.target === "string" ? body.target.trim().toLowerCase() : "testing";
    if (rawTarget !== "testing" && rawTarget !== "main") {
      res.status(400).json({ error: 'Invalid publish target. Use "testing" or "main".' });
      return;
    }

    if (rawTarget === "main") {
      res.status(503).json({ error: MAIN_SETUP_ERROR_MESSAGE });
      return;
    }

    const check = validatePageInput(body);
    if (!check.valid) {
      res.status(400).json({ error: check.errors[0], errors: check.errors });
      return;
    }

    const now = new Date().toISOString();
    const isEdit = Boolean(body.isEdit);
    const originalSlug = typeof body.originalSlug === "string" ? body.originalSlug.trim() : "";

    if (!fs.existsSync(CONTENT_INDEX_PATH)) {
      generateAllPages();
    }

    const managedPages = readJsonFileSafe<Array<Record<string, unknown>>>(CONTENT_PAGES_PATH, []);
    const indexData = readJsonFileSafe<{ pages?: Array<Record<string, unknown>> }>(CONTENT_INDEX_PATH, {
      pages: [],
    });

    const existingSlugs = new Set<string>([
      ...managedPages.map((p) => String(p.slug ?? "")),
      ...(Array.isArray(indexData?.pages) ? indexData.pages.map((p) => String(p.slug ?? "")) : []),
    ]);

    if ((!isEdit || check.page.slug !== originalSlug) && existingSlugs.has(check.page.slug)) {
      res.status(409).json({
        error: `Slug "/${check.page.slug}" already exists. Choose a unique slug or open that existing page to edit.`,
      });
      return;
    }

    const prevEntry = managedPages.find(
      (p) => String(p.slug ?? "") === check.page.slug || (originalSlug && String(p.slug ?? "") === originalSlug)
    );
    const page = {
      ...check.page,
      status: "testing",
      testingPublishedAt: now,
      mainPublishedAt: typeof prevEntry?.mainPublishedAt === "string" ? prevEntry.mainPublishedAt : null,
      updatedAt: now,
    };

    const nextPages = managedPages.filter(
      (p) => String(p.slug ?? "") !== page.slug && (originalSlug ? String(p.slug ?? "") !== originalSlug : true)
    );
    nextPages.push(page);

    fs.mkdirSync(path.dirname(CONTENT_PAGES_PATH), { recursive: true });
    fs.writeFileSync(CONTENT_PAGES_PATH, JSON.stringify(nextPages, null, 2) + "\n", "utf8");

    const genResult = generateAllPages();

    res.json({
      ok: true,
      mode: "preview",
      target: "testing",
      page,
      pageUrl: `/${page.slug}`,
      liveUrl: `${SITE_BASE_URL}/${page.slug}`,
      generated: genResult,
      message:
        "Testing (Omega) local preview updated: saved to content/pages.json and regenerated static HTML + sitemap.xml + llms.txt locally.",
    });
  });

  app.post("/api/inquiries", (req: Request, res: Response) => {
    const body = req.body ?? {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const company = typeof body.company === "string" ? body.company.trim() : "";
    const projectType = typeof body.projectType === "string" ? body.projectType.trim() : "website";
    const budget = typeof body.budget === "string" ? body.budget.trim() : "discuss";
    const timeline = typeof body.timeline === "string" ? body.timeline.trim() : "flexible";
    const details = typeof body.details === "string" ? body.details.trim() : "";

    if (!name || name.length < 2) {
      res.status(400).json({ error: "Please enter your full name." });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please enter a valid work email address." });
      return;
    }
    if (!details || details.length < 10) {
      res.status(400).json({
        error: "Please share a brief description of your project (at least 10 characters).",
      });
      return;
    }

    const referenceId = `EK-${Date.now().toString(36).toUpperCase()}`;
    const record: InquiryRecord = {
      referenceId,
      name,
      email,
      company,
      projectType,
      budget,
      timeline,
      details,
      receivedAt: new Date().toISOString(),
    };

    submittedInquiries.push(record);
    res.status(201).json({
      referenceId: record.referenceId,
      receivedAt: record.receivedAt,
      message: `Thanks, ${name}! Your project inquiry (${referenceId}) has been received. Emad will review your brief and respond within 1 business day.`,
    });
  });

  if (!isProduction) {
    app.use(express.static(path.resolve(__dirname, "public")));
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});


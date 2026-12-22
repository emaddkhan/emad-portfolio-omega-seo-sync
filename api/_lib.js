import crypto from "crypto";
import fs from "fs";
import path from "path";

function resolveSiteBaseUrl() {
  const raw = String(process.env.SITE_URL || "").trim().replace(/\/+$/, "");
  if (raw && /^https?:\/\/[A-Za-z0-9.-]+(?::\d+)?(?:\/[^\s]*)?$/.test(raw)) {
    return raw;
  }
  return "https://emad-portfolio-omega.vercel.app";
}

export const COOKIE_NAME = "ek_admin_session";
export const SITE_BASE_URL = resolveSiteBaseUrl();
export const SETUP_ERROR_MESSAGE =
  "Setup required: ADMIN_PASSWORD, ADMIN_SECRET, GITHUB_TOKEN Vercel env me set karen";
export const MAIN_SETUP_ERROR_MESSAGE =
  "Main publish setup required: GITHUB_REPO_MAIN (aur token ko us repo ki Contents write permission) set karen";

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

export function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

export function safeEqual(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a ?? "")).digest();
  const hashB = crypto.createHash("sha256").update(String(b ?? "")).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function parseCookies(req) {
  const header = req.headers?.cookie || "";
  const result = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function signSession(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySession(token, secret) {
  if (!token || !secret || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!parsed || typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionCookie(res, token) {
  const maxAge = 60 * 60 * 12; // 12 hours
  const cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${maxAge}`;
  res.setHeader("Set-Cookie", cookie);
}

export function clearSessionCookie(res) {
  const cookie = `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
  res.setHeader("Set-Cookie", cookie);
}

export function getAuthenticatedSession(req) {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) return null;
  const cookies = parseCookies(req);
  return verifySession(cookies[COOKIE_NAME], secret);
}

export function verifyCsrfRequest(req) {
  const xrw = String(req.headers?.["x-requested-with"] || "").toLowerCase();
  const origin = req.headers?.origin;
  const host = req.headers?.["x-forwarded-host"] || req.headers?.host;

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return false;
    } catch {
      return false;
    }
  }
  return xrw === "xmlhttprequest" || Boolean(origin && host);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error("Request body too large."));
      }
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on("error", reject);
  });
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

export function validatePageInput(input) {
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
    errors.push("Slug must contain lowercase letters, numbers, and hyphens only.");
  }
  if (RESERVED_SLUGS.has(slug)) {
    errors.push(`Slug "${slug}" is reserved.`);
  }
  if (!category || category.length < 2 || category.length > 60) {
    errors.push("Category is required.");
  }
  if (!heading || heading.length < 3 || heading.length > 140) {
    errors.push("Heading (H1) is required.");
  }
  if (!question || question.length < 5 || question.length > 220) {
    errors.push("Question is required.");
  }
  if (!answer || answer.length < 15 || answer.length > 900) {
    errors.push("Direct answer is required (at least 15 characters).");
  }
  if (!mainContent || mainContent.length < 20 || mainContent.length > 12000) {
    errors.push("Main content is required (at least 20 characters).");
  }
  if (!Number.isFinite(priceMin) || !Number.isFinite(priceMax) || priceMin <= 0 || priceMax <= 0) {
    errors.push("Price minimum and maximum must be positive numbers.");
  } else if (priceMin > priceMax) {
    errors.push("Minimum price must be less than or equal to maximum price.");
  } else if (priceMin === priceMax) {
    errors.push("Please provide a price range (maximum greater than minimum).");
  }

  const rawFeatures = Array.isArray(input?.features)
    ? input.features
    : String(input?.features ?? "").split(/\r?\n/);
  const features = rawFeatures
    .map((f) => String(f ?? "").trim())
    .filter(Boolean)
    .slice(0, 12);
  if (features.length < 1) {
    errors.push("Add at least 1 feature.");
  }

  const rawFaqs = Array.isArray(input?.faqs) ? input.faqs : [];
  const faqs = rawFaqs
    .map((f) => ({
      question: String(f?.question ?? "").trim(),
      answer: String(f?.answer ?? "").trim(),
    }))
    .filter((f) => f.question && f.answer)
    .slice(0, 10);
  if (faqs.length < 1) {
    errors.push("Add at least 1 FAQ question and answer pair.");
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

export function getGithubConfig(target = "testing") {
  const token = process.env.GITHUB_TOKEN || "";
  const isMain = target === "main";
  const repo = isMain
    ? (process.env.GITHUB_REPO_MAIN || "").trim()
    : (process.env.GITHUB_REPO_TESTING || process.env.GITHUB_REPO || "emaddkhan/emad-portfolio").trim();
  const branch = isMain
    ? (process.env.GITHUB_BRANCH_MAIN || process.env.GITHUB_BRANCH || "main").trim()
    : (process.env.GITHUB_BRANCH_TESTING || process.env.GITHUB_BRANCH || "main").trim();

  if (repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    throw new Error(`Invalid ${isMain ? "GITHUB_REPO_MAIN" : "GITHUB_REPO_TESTING"} format.`);
  }
  return { token, repo, branch, target: isMain ? "main" : "testing" };
}

export async function githubReadPagesJson(target = "testing") {
  const { token, repo, branch } = getGithubConfig(target);
  if (target === "main" && (!repo || !token)) {
    throw new Error(MAIN_SETUP_ERROR_MESSAGE);
  }
  if (!token) {
    throw new Error(SETUP_ERROR_MESSAGE);
  }
  const url = `https://api.github.com/repos/${repo}/contents/content/pages.json?ref=${encodeURIComponent(branch)}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "emad-portfolio-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (res.status === 404) {
    return { pages: [], sha: null };
  }
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`GitHub read failed (${res.status}): ${detail.slice(0, 200)}`);
  }
  const data = await res.json();
  const decoded = Buffer.from(data.content || "", "base64").toString("utf8").trim();
  const parsed = decoded ? JSON.parse(decoded) : [];
  return {
    pages: Array.isArray(parsed) ? parsed : [],
    sha: data.sha || null,
  };
}

export async function githubWritePagesJson(pages, sha, commitMessage, target = "testing") {
  const { token, repo, branch } = getGithubConfig(target);
  if (target === "main" && (!repo || !token)) {
    throw new Error(MAIN_SETUP_ERROR_MESSAGE);
  }
  if (!token) {
    throw new Error(SETUP_ERROR_MESSAGE);
  }
  const url = `https://api.github.com/repos/${repo}/contents/content/pages.json`;
  const contentBase64 = Buffer.from(JSON.stringify(pages, null, 2) + "\n", "utf8").toString("base64");
  const body = {
    message: commitMessage,
    content: contentBase64,
    branch,
    ...(sha ? { sha } : {}),
  };

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "emad-portfolio-admin",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`GitHub commit failed (${res.status}): ${detail.slice(0, 240)}`);
  }
  const data = await res.json();
  return {
    commitSha: data?.commit?.sha || "",
    commitUrl: data?.commit?.html_url || "",
  };
}

export function readLocalJsonSafe(relPath, fallback) {
  try {
    const full = path.join(process.cwd(), relPath);
    if (!fs.existsSync(full)) return fallback;
    return JSON.parse(fs.readFileSync(full, "utf8"));
  } catch {
    return fallback;
  }
}

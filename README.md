# Emad Khan Portfolio & Two-Stage Content Dashboard

Static SEO portfolio and standalone `/admin` content publishing dashboard with a **two-stage publish workflow**: publish to **Testing (Omega)** first for review, then **Approve & Publish to Main** when ready.

## Two-Stage Publish Flow (`/admin`)

1. **Stage 1 — Publish to Testing (Omega)** (coral button)
   - Commits the entry to `content/pages.json` in `GITHUB_REPO_TESTING` (falls back to `GITHUB_REPO` or `emaddkhan/emad-portfolio`) with `status: "testing"` and `testingPublishedAt`.
   - Omega rebuilds via `npm run build` (`node scripts/generate-pages.mjs && vite build`), generating `public/<slug>/index.html`, `public/content-index.json`, `public/sitemap.xml`, and `public/llms.txt` while staying behind Omega's `noindex` robots rules.
2. **Stage 2 — Approve & Publish to Main** (deep-green button)
   - Opens a confirmation modal (`"Ye page main site par live ho jayega"` + `/slug`).
   - Requires `GITHUB_REPO_MAIN` (if unset, `/api/publish` returns HTTP `503` with a clear setup message — never fake success).
   - Commits the entry to `content/pages.json` in `GITHUB_REPO_MAIN` with `status: "live"` and `mainPublishedAt`, triggering the Main Vercel build (which generates static HTML, `sitemap.xml`, and `llms.txt` using the Main project's `SITE_URL`).
   - Best-effort syncs `status: "live"` + `mainPublishedAt` back to Omega's `content/pages.json` (if sync fails, Main publish still succeeds with a warning).

## Required Vercel Environment Variables

Configure these in **Vercel Project Settings -> Environment Variables**:

| Variable | Required | Description |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Yes | Strong password used to sign in at `/admin`. |
| `ADMIN_SECRET` | Yes | Long random string (32+ chars) used to HMAC-sign the `HttpOnly` session cookie. |
| `GITHUB_TOKEN` | Yes | Single fine-grained GitHub PAT with **Contents: Read and write** on the testing repo (and on the main repo once you enable Main publishing). |
| `GITHUB_REPO_TESTING` | Optional | Testing/Omega repo (`owner/repo`). Defaults to `GITHUB_REPO` or `emaddkhan/emad-portfolio`. |
| `GITHUB_REPO_MAIN` | For Main publish | Main production repo (`owner/repo`). Required before **Approve & Publish to Main** will commit. |
| `GITHUB_BRANCH` | Optional | Target branch (default `main`). `GITHUB_BRANCH_TESTING` / `GITHUB_BRANCH_MAIN` can also be set separately if needed. |
| `SITE_URL` | Recommended | Base URL used by `scripts/generate-pages.mjs` for canonical links, OG tags, `sitemap.xml`, and `llms.txt`. Defaults to `https://emad-portfolio-omega.vercel.app`. Set this to your main production domain on the Main Vercel project. |

> Never commit secrets into the repository.

## Page Badges & Search Engine Protection

- Left sidebar badges in `/admin`: **Testing · Omega** (coral), **Live · Main** (deep green), and **Existing** (pre-existing static pages).
- `/admin` includes `<meta name="robots" content="noindex, nofollow" />` and is excluded from `sitemap.xml`, `llms.txt`, and `content-index.json`.
- `public/robots.txt`, `src/`, and `index.html` are never modified by the page generator.

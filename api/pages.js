import {
  getAuthenticatedSession,
  githubReadPagesJson,
  readLocalJsonSafe,
  sendJson,
} from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 401, { error: "Authentication required." });
  }

  const indexData = readLocalJsonSafe("public/content-index.json", { pages: [] });
  let managedPages = readLocalJsonSafe("content/pages.json", []);
  let source = "local-fallback";

  if (process.env.GITHUB_TOKEN) {
    try {
      const gh = await githubReadPagesJson("testing");
      managedPages = gh.pages;
      source = "github";
    } catch {
      source = "content-index-fallback";
    }
  }

  const indexedPages = Array.isArray(indexData?.pages) ? indexData.pages : [];
  const mergedMap = new Map();
  for (const item of indexedPages) {
    mergedMap.set(item.slug, item);
  }
  for (const m of managedPages) {
    const existing = mergedMap.get(m.slug) || {};
    mergedMap.set(m.slug, {
      ...existing,
      ...m,
      title: `${m.heading} | Emad Khan`,
      source: "dashboard",
    });
  }

  return sendJson(res, 200, {
    ok: true,
    mode: "live",
    source,
    hasMainRepo: Boolean(process.env.GITHUB_REPO_MAIN),
    managedPages,
    pages: Array.from(mergedMap.values()),
  });
}

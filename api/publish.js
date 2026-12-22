import {
  MAIN_SETUP_ERROR_MESSAGE,
  SETUP_ERROR_MESSAGE,
  SITE_BASE_URL,
  getAuthenticatedSession,
  githubReadPagesJson,
  githubWritePagesJson,
  readJsonBody,
  readLocalJsonSafe,
  sendJson,
  validatePageInput,
  verifyCsrfRequest,
} from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (!verifyCsrfRequest(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }

  const body = await readJsonBody(req);
  const rawTarget = typeof body.target === "string" ? body.target.trim().toLowerCase() : "testing";
  if (rawTarget !== "testing" && rawTarget !== "main") {
    return sendJson(res, 400, { error: 'Invalid publish target. Use "testing" or "main".' });
  }
  const target = rawTarget;

  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return sendJson(res, 503, { error: SETUP_ERROR_MESSAGE });
  }

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 401, { error: "Authentication required. Please sign in again." });
  }

  if (target === "main") {
    if (!process.env.GITHUB_REPO_MAIN || !process.env.GITHUB_TOKEN) {
      return sendJson(res, 503, { error: MAIN_SETUP_ERROR_MESSAGE });
    }
  } else if (!process.env.GITHUB_TOKEN) {
    return sendJson(res, 503, { error: SETUP_ERROR_MESSAGE });
  }

  const check = validatePageInput(body);
  if (!check.valid) {
    return sendJson(res, 400, { error: check.errors[0], errors: check.errors });
  }

  const now = new Date().toISOString();
  const isEdit = Boolean(body.isEdit);
  const originalSlug = typeof body.originalSlug === "string" ? body.originalSlug.trim() : "";

  try {
    if (target === "testing") {
      const { pages, sha } = await githubReadPagesJson("testing");
      const indexData = readLocalJsonSafe("public/content-index.json", { pages: [] });
      const existingSlugs = new Set([
        ...pages.map((p) => p.slug),
        ...(Array.isArray(indexData?.pages) ? indexData.pages.map((p) => p.slug) : []),
      ]);

      if ((!isEdit || check.page.slug !== originalSlug) && existingSlugs.has(check.page.slug)) {
        return sendJson(res, 409, {
          error: `Slug "/${check.page.slug}" already exists. Choose a unique slug or open that existing page to edit.`,
        });
      }

      const prevEntry = pages.find((p) => p.slug === check.page.slug || (originalSlug && p.slug === originalSlug));
      const nextPage = {
        ...check.page,
        status: "testing",
        testingPublishedAt: now,
        mainPublishedAt: prevEntry?.mainPublishedAt || check.page.mainPublishedAt || null,
        updatedAt: now,
      };

      const nextPages = pages.filter(
        (p) => p.slug !== nextPage.slug && (originalSlug ? p.slug !== originalSlug : true)
      );
      nextPages.push(nextPage);

      const commitMsg = `content(testing): ${isEdit ? "update" : "publish"} /${nextPage.slug} via admin dashboard`;
      const commit = await githubWritePagesJson(nextPages, sha, commitMsg, "testing");

      return sendJson(res, 200, {
        ok: true,
        mode: "live",
        target: "testing",
        page: nextPage,
        commitSha: commit.commitSha,
        commitUrl: commit.commitUrl,
        pageUrl: `${SITE_BASE_URL}/${nextPage.slug}`,
        message:
          "Published to Testing (Omega) content/pages.json. Omega is rebuilding — review the page there before approving for Main.",
      });
    }

    // target === "main"
    const { pages: mainPages, sha: mainSha } = await githubReadPagesJson("main");
    const prevMainEntry = mainPages.find(
      (p) => p.slug === check.page.slug || (originalSlug && p.slug === originalSlug)
    );

    const livePage = {
      ...check.page,
      status: "live",
      testingPublishedAt: prevMainEntry?.testingPublishedAt || check.page.testingPublishedAt || now,
      mainPublishedAt: now,
      updatedAt: now,
    };

    const nextMainPages = mainPages.filter(
      (p) => p.slug !== livePage.slug && (originalSlug ? p.slug !== originalSlug : true)
    );
    nextMainPages.push(livePage);

    const mainCommitMsg = `content(main): approve & publish /${livePage.slug} via admin dashboard`;
    const mainCommit = await githubWritePagesJson(nextMainPages, mainSha, mainCommitMsg, "main");

    // Best-effort status sync back to Testing (Omega) content/pages.json
    let warning = null;
    try {
      const { pages: testPages, sha: testSha } = await githubReadPagesJson("testing");
      const nextTestPages = testPages.filter(
        (p) => p.slug !== livePage.slug && (originalSlug ? p.slug !== originalSlug : true)
      );
      nextTestPages.push(livePage);
      await githubWritePagesJson(
        nextTestPages,
        testSha,
        `content(sync): mark /${livePage.slug} as live after main publish`,
        "testing"
      );
    } catch (syncErr) {
      warning = `Main site publish succeeded, but Omega (testing) status sync failed: ${
        syncErr instanceof Error ? syncErr.message : "unknown error"
      }`;
    }

    return sendJson(res, 200, {
      ok: true,
      mode: "live",
      target: "main",
      page: livePage,
      commitSha: mainCommit.commitSha,
      commitUrl: mainCommit.commitUrl,
      pageUrl: `/${livePage.slug}`,
      warning,
      message:
        "Approved & published to Main repository content/pages.json. Main site is now deploying with updated static HTML, sitemap.xml, and llms.txt.",
    });
  } catch (err) {
    return sendJson(res, 502, {
      error: err instanceof Error ? err.message : "Failed to commit to GitHub.",
    });
  }
}

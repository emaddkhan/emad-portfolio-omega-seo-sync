import {
  SETUP_ERROR_MESSAGE,
  getAuthenticatedSession,
  readJsonBody,
  safeEqual,
  sendJson,
  setSessionCookie,
  signSession,
  verifyCsrfRequest,
} from "./_lib.js";

export default async function handler(req, res) {
  const hasPassword = Boolean(process.env.ADMIN_PASSWORD);
  const hasSecret = Boolean(process.env.ADMIN_SECRET);
  const hasGithub = Boolean(process.env.GITHUB_TOKEN);
  const hasMainRepo = Boolean(process.env.GITHUB_REPO_MAIN);

  if (req.method === "GET") {
    const session = getAuthenticatedSession(req);
    return sendJson(res, 200, {
      authenticated: Boolean(session),
      mode: "live",
      previewAvailable: false,
      configured: hasPassword && hasSecret && hasGithub,
      envStatus: { hasPassword, hasSecret, hasGithub, hasMainRepo },
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }

  if (!verifyCsrfRequest(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }

  if (!hasPassword || !hasSecret) {
    return sendJson(res, 503, { error: SETUP_ERROR_MESSAGE });
  }

  const body = await readJsonBody(req);
  const password = typeof body.password === "string" ? body.password : "";

  if (!password || !safeEqual(password, process.env.ADMIN_PASSWORD)) {
    return sendJson(res, 401, { error: "Invalid admin password." });
  }

  const token = signSession(
    {
      role: "admin",
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 12,
    },
    process.env.ADMIN_SECRET
  );
  setSessionCookie(res, token);

  return sendJson(res, 200, {
    ok: true,
    mode: "live",
    hasGithub,
    message: hasGithub
      ? "Signed in to Content Dashboard."
      : "Signed in, but GITHUB_TOKEN is not configured yet for live publishing.",
  });
}

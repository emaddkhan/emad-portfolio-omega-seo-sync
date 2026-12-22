import { clearSessionCookie, sendJson, verifyCsrfRequest } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed." });
  }
  if (!verifyCsrfRequest(req)) {
    return sendJson(res, 403, { error: "Invalid request origin." });
  }
  clearSessionCookie(res);
  return sendJson(res, 200, { ok: true });
}

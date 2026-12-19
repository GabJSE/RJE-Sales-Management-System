import app from "../backend/app.js";

// Vercel may expose the original URL or the internal rewrite destination.
// Restore only the explicitly routed API path and preserve the original query.
export function resolveRequestUrl(originalUrl) {
  const url = new URL(originalUrl, "http://rje.internal");
  const path = url.searchParams.get("__rje_path");
  url.searchParams.delete("__rje_path");
  if (url.pathname === "/api/index" && path) {
    if (path.split("/").some(segment => !segment || segment === "." || segment === ".." || /[\\?#]/.test(segment))) return null;
    url.pathname = `/api/${path}`;
  }
  return url.pathname + url.search;
}

export default function handler(req, res) {
  const url = resolveRequestUrl(req.url);
  if (!url) { res.statusCode = 400; res.end("Invalid route"); return; }
  req.url = url;
  return app(req, res);
}

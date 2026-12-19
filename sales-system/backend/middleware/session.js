import jwt from "jsonwebtoken";
import { allowedOrigins, isProduction } from "../config/runtime.js";

const name = "__Host-rje_session";
const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" };

export function sessionToken(req) {
  const header = req.headers.cookie || "";
  return header.split(";").map(part => part.trim()).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
}

export function sessionResponse(res, token) {
  if (!isProduction()) return { token };
  const expiry = jwt.decode(token)?.exp;
  res.cookie(name, token, { ...cookieOptions, expires: new Date(expiry * 1000) });
  return {};
}

export function clearSession(res) {
  if (isProduction()) res.clearCookie(name, cookieOptions);
}

export function protectCookieOrigin(req, res, next) {
  if (!isProduction() || ["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  // Express routes are case-insensitive and accept a trailing slash by default.
  const isLogin = req.path.toLowerCase().replace(/\/+$/, "") === "/api/auth/login";
  if (!sessionToken(req) && !isLogin) return next();
  if (!allowedOrigins().includes(req.get("origin"))) return res.status(403).json({ message: "Request origin is not allowed." });
  next();
}

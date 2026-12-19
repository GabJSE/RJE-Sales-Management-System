export const isProduction = () => process.env.NODE_ENV === "production";

export function allowedOrigins() {
  const values = (process.env.CORS_ORIGINS || (isProduction() ? "" : "http://localhost:5173,http://127.0.0.1:5173")).split(",");
  if (process.env.APP_ORIGIN) values.push(process.env.APP_ORIGIN);
  if (process.env.VERCEL_URL) values.push(`https://${process.env.VERCEL_URL}`);
  // The public production alias differs from the generated deployment URL.
  // Vercel also exposes this value to previews, where it must not grant access.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL && process.env.VERCEL_ENV === "production") values.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  if (process.env.VERCEL_BRANCH_URL && process.env.VERCEL_ENV === "preview") values.push(`https://${process.env.VERCEL_BRANCH_URL}`);
  return [...new Set(values.map(value => value.trim()).filter(Boolean))];
}

export function validateRuntimeConfig() {
  if (!isProduction()) return;
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith("replace-")) throw new Error("JWT_SECRET must be a strong production secret.");
  for (const origin of allowedOrigins()) {
    const url = new URL(origin);
    if (url.protocol !== "https:" || url.origin !== origin) throw new Error("Production origins must be exact HTTPS origins.");
  }
  if (!allowedOrigins().length) throw new Error("Configure APP_ORIGIN or CORS_ORIGINS for production.");
}

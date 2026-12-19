import crypto from "node:crypto";
import { isProduction, allowedOrigins } from "./runtime.js";

const required = (name) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
};

const getEncryptionKey = () => {
  const value = required("TIKTOK_TOKEN_ENCRYPTION_KEY");
  const key = Buffer.from(value, /^[a-f0-9]{64}$/i.test(value) ? "hex" : "base64");
  if (key.length !== 32) throw new Error("TIKTOK_TOKEN_ENCRYPTION_KEY must decode to exactly 32 bytes.");
  return key;
};

const productionUrl = (value, name, host) => {
  if (!isProduction()) return value;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || (host && url.hostname !== host)) throw new Error(`${name} has an invalid production URL.`);
  if (!host && !allowedOrigins().includes(url.origin)) throw new Error(`${name} must use a configured production origin.`);
  return value;
};

export const getTikTokConfig = () => ({
  appKey: required("TIKTOK_APP_KEY"),
  serviceId: required("TIKTOK_SERVICE_ID"),
  appSecret: required("TIKTOK_APP_SECRET"),
  redirectUri: productionUrl(required("TIKTOK_REDIRECT_URI"), "TIKTOK_REDIRECT_URI"),
  frontendRedirectUri: productionUrl(process.env.TIKTOK_FRONTEND_REDIRECT_URI || (isProduction() ? required("APP_ORIGIN") + "/settings/tiktok" : "http://localhost:5173/settings/tiktok"), "TIKTOK_FRONTEND_REDIRECT_URI"),
  authorizationUrl: productionUrl(process.env.TIKTOK_AUTHORIZATION_URL || "https://services.tiktokshop.com/open/authorize", "TIKTOK_AUTHORIZATION_URL", "services.tiktokshop.com"),
  tokenBaseUrl: productionUrl(process.env.TIKTOK_TOKEN_BASE_URL || "https://auth.tiktok-shops.com", "TIKTOK_TOKEN_BASE_URL", "auth.tiktok-shops.com"),
  apiBaseUrl: productionUrl(process.env.TIKTOK_API_BASE_URL || "https://open-api.tiktokglobalshop.com", "TIKTOK_API_BASE_URL", "open-api.tiktokglobalshop.com"),
  tokenEncryptionKey: getEncryptionKey(),
});

export const encryptToken = (value) => {
  const key = getTikTokConfig().tokenEncryptionKey;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return {
    value: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
  };
};

export const decryptToken = ({ value, iv, tag }) => {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getTikTokConfig().tokenEncryptionKey,
    Buffer.from(iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(value, "base64")),
    decipher.final(),
  ]).toString("utf8");
};

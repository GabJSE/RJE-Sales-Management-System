import crypto from "node:crypto";
import RateLimitBucket from "../models/RateLimitBucket.js";

export function sensitiveLimit({ limit = 5, windowMs = 15 * 60000, key = req => String(req.user?._id || req.ip), scope } = {}) {
  return async (req, res, next) => {
    try {
      const now = Date.now();
      const expiresAt = new Date((Math.floor(now / windowMs) + 1) * windowMs);
      const route = scope || `${req.method}:${req.baseUrl}:${req.route?.path || req.path}`;
      const id = crypto.createHash("sha256").update(`${route}:${key(req)}:${expiresAt.getTime()}`).digest("hex");
      const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt } };
      let entry;
      try {
        entry = await RateLimitBucket.findOneAndUpdate({ _id: id }, update, { upsert: true, new: true }).lean();
      } catch (error) {
        if (error.code !== 11000) throw error;
        entry = await RateLimitBucket.findOneAndUpdate({ _id: id }, update, { new: true }).lean();
      }
      if (entry.count > limit) {
        res.set("Retry-After", String(Math.max(1, Math.ceil((expiresAt.getTime() - now) / 1000))));
        return res.status(429).json({ message: "Too many attempts. Please try again later." });
      }
      next();
    } catch (error) { next(error); }
  };
}

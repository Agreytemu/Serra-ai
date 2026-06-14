/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from "express";

interface RateLimitBucket {
  tokens: number;
  lastRefill: number;
}

const ipBuckets = new Map<string, RateLimitBucket>();

const WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_TOKENS = 60; // Max 60 requests per window

/**
 * Token Bucket Rate Limiter Middleware to protect against Denial-of-Wallet (DoW) attacks
 * and API key resource exhaustion.
 */
export function rateLimiterMiddleware(req: Request, res: Response, next: NextFunction) {
  const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "127.0.0.1";
  const now = Date.now();

  if (!ipBuckets.has(ip)) {
    ipBuckets.set(ip, {
      tokens: MAX_TOKENS,
      lastRefill: now,
    });
  }

  const bucket = ipBuckets.get(ip)!;
  const timeElapsed = now - bucket.lastRefill;

  // Proportionally refill tokens based on time elapsed
  const refillTokens = Math.floor(timeElapsed * (MAX_TOKENS / WINDOW_MS));
  if (refillTokens > 0) {
    bucket.tokens = Math.min(MAX_TOKENS, bucket.tokens + refillTokens);
    bucket.lastRefill = now;
  }

  if (bucket.tokens <= 0) {
    console.warn(`[RateLimit] Limit exceeded for IP: ${ip} on route: ${req.originalUrl}`);
    res.status(429).json({
      error: "Too Many Requests",
      message: "Neural transit rate limit exceeded. Please wait a moment before sending more messages.",
    });
    return;
  }

  // Deduct 1 token for this request
  bucket.tokens -= 1;
  next();
}

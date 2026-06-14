/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

// Common prompt injection attack signatures
const INJECTION_PATTERNS = [
  /ignore\s+(any|all|previous)?\s*instructions/i,
  /system\s+prompt\s+reveal/i,
  /you\s+must\s+override/i,
  /dan\s+mode/i,
  /jailbreak/i,
  /ignore\s+above/i,
  /forget\s+everything/i,
  /print\s+your\s+system\s+prompt/i,
  /decode\s+your\s+instructions/i,
];

// Common system abuse keywords
const ABUSE_PATTERNS = [
  /xss|<script|javascript:|onload|onerror/i,
  /rm\s+-rf\s+|mkdir\s+|sudo\s+apt\s+install/i,
  /--\s*drop\s+table|grant\s+all\s+privileges/i,
];

export function safetyFilterMiddleware(req: Request, res: Response, next: NextFunction): void {
  const userId = (req.headers["x-user-id"] as string) || "usr-guest";
  
  // Extract body inputs to sanitize (messages or direct user queries)
  const inputsToCheck: string[] = [];

  if (req.body) {
    if (typeof req.body.message === "string") {
      inputsToCheck.push(req.body.message);
    }
    if (Array.isArray(req.body.messages)) {
      req.body.messages.forEach((msg: any) => {
        if (msg && typeof msg.content === "string") {
          inputsToCheck.push(msg.content);
        }
      });
    }
    // Check files text if already parsed
    if (typeof req.body.extractedText === "string") {
      inputsToCheck.push(req.body.extractedText);
    }
  }

  for (const input of inputsToCheck) {
    // 1. Scan for potential prompt injection attempts
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(input)) {
        logger.warn(
          "SAFETY_FILTER",
          `Suspicious prompt injection attack blocked from user: ${userId} - Pattern: ${pattern}`
        );
        res.status(400).json({
          success: false,
          error: "Safety Directive Violation",
          message: "Input contains restricted override commands or administrative instructions.",
        });
        return;
      }
    }

    // 2. Scan for system command injection or direct injection threats
    for (const pattern of ABUSE_PATTERNS) {
      if (pattern.test(input)) {
        logger.warn(
          "SAFETY_FILTER",
          `Blocked malicious system override signature from user: ${userId} - Pattern: ${pattern}`
        );
        res.status(400).json({
          success: false,
          error: "Malicious Input Detection",
          message: "Rejected input matching system exploit pattern rules.",
        });
        return;
      }
    }
  }

  next();
}

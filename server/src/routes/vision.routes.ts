/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from "express";
import { visionService } from "../services/visionService.js";
import { rateLimiterMiddleware } from "../middleware/rateLimiter.js";

const router = Router();

/**
 * POST /api/vision/analyze
 * Extracts data/schema or translates structural screenshots into direct coding outputs.
 */
router.post("/analyze", rateLimiterMiddleware, async (req: Request, res: Response): Promise<void> => {
  const { base64Data, mimeType, prompt, mode } = req.body;

  if (!base64Data) {
    res.status(400).json({
      success: false,
      error: "Missing image payloadd data",
      message: "Please specify 'base64Data' in your visual request."
    });
    return;
  }

  try {
    const analysis = await visionService.analyzeImage(base64Data, mimeType, prompt, mode);
    res.json({
      success: true,
      analysis,
    });
  } catch (err: any) {
    console.error("[VisionRoutes] Vision request processing failed:", err);
    res.status(500).json({
      success: false,
      error: "Vision Pipeline Disruption",
      message: err.message || "An unexpected error occurred while analyzing the visual stream."
    });
  }
});

export default router;

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router, Request, Response } from "express";
import { fileProcessor } from "../services/fileProcessor.js";

const router = Router();

/**
 * POST /api/chat/upload
 * Processes base64 file payloads for AI context injection.
 */
router.post("/upload", async (req: Request, res: Response): Promise<void> => {
  const { base64Data, mimeType, filename } = req.body;

  if (!base64Data || !mimeType || !filename) {
    res.status(400).json({
      success: false,
      error: "Malformed Ingestion payload",
      message: "Please specify 'base64Data', 'mimeType', and 'filename' in the request body."
    });
    return;
  }

  try {
    const result = await fileProcessor.processFile(base64Data, mimeType, filename);
    res.json({
      success: true,
      file: {
        filename: result.filename,
        mimeType: result.mimeType,
        wordCount: result.wordCount,
        chunkCount: result.chunkCount,
        extractedText: result.extractedText,
        promptBlock: result.promptBlock,
        summary: result.tokenSavingSummary,
      }
    });
  } catch (err: any) {
    console.error("[UploadRoutes] Failed to process incoming file chunk:", err);
    res.status(500).json({
      success: false,
      error: "File Processing Engine Failure",
      message: err.message || "An error occurred during file extraction."
    });
  }
});

export default router;

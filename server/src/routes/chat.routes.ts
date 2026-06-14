/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Router } from "express";
import { chatController } from "../controllers/chatController.js";
import { rateLimiterMiddleware } from "../middleware/rateLimiter.js";
import { safetyFilterMiddleware } from "../middleware/safetyFilter.js";

const router = Router();

// Apply rate limiter + safety pre-filters to protect high-cost AI operations
router.post("/stream", rateLimiterMiddleware, safetyFilterMiddleware, chatController.handleStream.bind(chatController));
router.post("/message", rateLimiterMiddleware, safetyFilterMiddleware, chatController.handleMessage.bind(chatController));
router.post("/regenerate", rateLimiterMiddleware, safetyFilterMiddleware, chatController.handleRegenerate.bind(chatController));
router.get("/history/:chatId", rateLimiterMiddleware, chatController.handleHistory.bind(chatController));

export default router;

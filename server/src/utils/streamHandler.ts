/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Response } from "express";

export class StreamHandler {
  /**
   * Writes the necessary headers for establishing an SSE connection.
   */
  public establishSSEHeaders(res: Response): void {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // Prevent NGINX buffering streams
    res.flushHeaders();
  }

  /**
   * Helper to write a JSON payload onto the SSE pipeline.
   */
  public sendSSEChunk(res: Response, data: any): void {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  }

  /**
   * Injects keep-alive comment headers to prevent infrastructure timeouts.
   */
  public sendKeepAlive(res: Response): void {
    res.write(": keepalive\n\n");
  }

  /**
   * Writes the traditional concluding stream chunk and terminates.
   */
  public terminateStream(res: Response): void {
    res.write("data: [DONE]\n\n");
    res.end();
  }

  /**
   * Automatically initializes a safe periodic keepalive heartbeat.
   * Returns a function to clean up the interval when the transmission terminates.
   */
  public startHeartbeat(res: Response, intervalMs: number = 15000): () => void {
    const timer = setInterval(() => {
      try {
        this.sendKeepAlive(res);
      } catch (err) {
        console.error("[StreamHandler] Failed to feed heartbeat:", err);
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }
}

export const streamHandler = new StreamHandler();

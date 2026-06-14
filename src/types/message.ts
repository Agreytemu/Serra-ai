/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AttachedFile } from "../types";

export type MessageRole = "user" | "model" | "assistant";
export type MessageStatus = "sent" | "streaming" | "completed" | "failed";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string; // Formatting timestamp
  attachedFiles?: AttachedFile[];
  status?: MessageStatus;
  isStreaming?: boolean;
}

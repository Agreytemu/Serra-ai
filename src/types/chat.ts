/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Message } from "./message";
import { MemoryFact } from "../types";

export interface Chat {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  lastUpdatedAt: string;
  isPinned: boolean;
  isArchived: boolean;
  messages?: Message[];
  memoryFacts?: MemoryFact[];
}

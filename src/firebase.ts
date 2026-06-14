/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Re-export core elements from the centralized firebase service lib
export { 
  db, 
  auth, 
  OperationType, 
  handleFirestoreError, 
  testFirestoreConnection 
} from "./lib/firebase";
export type { FirestoreErrorInfo } from "./lib/firebase";

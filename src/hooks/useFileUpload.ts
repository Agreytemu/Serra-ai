/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from "react";

export interface UploadedFileMetrics {
  filename: string;
  mimeType: string;
  wordCount: number;
  extractedText: string;
  promptBlock: string;
  summary: string;
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<UploadedFileMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
    });
  };

  const uploadFile = useCallback(async (file: File): Promise<UploadedFileMetrics | null> => {
    setUploading(true);
    setError(null);

    // Limit client-side uploads to 15MB for stability
    if (file.size > 15 * 1024 * 1024) {
      setError("File exceeds maximum allowance boundary of 15MB.");
      setUploading(false);
      return null;
    }

    try {
      const base64Data = await convertToBase64(file);
      
      const response = await fetch("/api/chat/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          base64Data,
          mimeType: file.type || "application/octet-stream",
          filename: file.name,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.message || "Failed to process the uploaded asset.");
      }

      const responseData = await response.json();
      if (responseData.success && responseData.file) {
        const metrics: UploadedFileMetrics = responseData.file;
        setResult(metrics);
        setUploading(false);
        return metrics;
      } else {
        throw new Error("Invalid response format received from processing engine.");
      }
    } catch (err: any) {
      console.error("[useFileUpload] Error uploading file:", err);
      setError(err.message || "An unexpected error occurred during ingestion.");
      setUploading(false);
      return null;
    }
  }, []);

  const clearUpload = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    uploading,
    result,
    error,
    uploadFile,
    clearUpload,
  };
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { Upload, FileText, CheckCircle, AlertTriangle, X } from "lucide-react";
import { useFileUpload, UploadedFileMetrics } from "../../hooks/useFileUpload";

interface FileUploaderProps {
  onFileProcessed: (fileMetrics: UploadedFileMetrics) => void;
  onClear?: () => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onFileProcessed,
  onClear,
}) => {
  const { uploading, result, error, uploadFile, clearUpload } = useFileUpload();
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const metrics = await uploadFile(file);
      if (metrics) {
        onFileProcessed(metrics);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const metrics = await uploadFile(file);
      if (metrics) {
        onFileProcessed(metrics);
      }
    }
  };

  const handleReset = () => {
    clearUpload();
    if (onClear) onClear();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div id="totoo-file-intelligence-uploader" className="w-full">
      {!result ? (
        <div
          id="totoo-dropzone"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 text-center ${
            dragOver
              ? "border-green-500 bg-green-500/5 text-green-300"
              : uploading
              ? "border-zinc-800 bg-zinc-950/20 text-zinc-500 pointer-events-none"
              : "border-zinc-800 hover:border-zinc-600 bg-zinc-950/50 hover:bg-zinc-950 text-zinc-400"
          }`}
        >
          <input
            id="totoo-raw-file-input"
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept=".txt,.md,.py,.js,.ts,.tsx,.jsx,.html,.css,.pdf,.json"
          />

          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-t-green-500 border-zinc-800 rounded-full animate-spin" />
              <p className="text-xs font-mono text-zinc-400 animate-pulse">EXTRACTING METRICS & LEXEMES...</p>
            </div>
          ) : (
            <>
              <Upload className="w-8 h-8 mb-2 opacity-60 text-zinc-300" />
              <p className="text-sm text-zinc-200 font-medium">
                {dragOver ? "Drop content here to ingest" : "Drag & drop files or click to scan"}
              </p>
              <p className="text-[10px] text-zinc-500 font-mono mt-1">
                Supports Plain Text, Code, markdown, and PDF (Max 15MB)
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="p-4 bg-zinc-950/60 border border-zinc-800 rounded-xl flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-sans text-zinc-200 font-medium truncate max-w-xs" title={result.filename}>
                {result.filename}
              </p>
              <p className="text-xs font-mono text-green-400/90 mt-0.5">
                Saved {result.wordCount} words into context memory
              </p>
            </div>
          </div>
          <button
            id="remove-attached-document-btn"
            onClick={handleReset}
            className="p-1 px-2 border border-zinc-850 bg-zinc-900 rounded-md hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 cursor-pointer transition-all duration-150"
            title="Purge attachment"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 flex items-start gap-2 animate-shake">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="text-xs leading-normal font-mono">{error}</p>
        </div>
      )}
    </div>
  );
};

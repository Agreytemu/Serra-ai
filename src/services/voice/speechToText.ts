/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SpeechToTextConfig {
  language?: string;
  interimResults?: boolean;
  maxAlternatives?: number;
  continuous?: boolean;
  onResult: (text: string, isFinal: boolean) => void;
  onError?: (error: any) => void;
  onEnd?: () => void;
}

export class SpeechToTextService {
  private recognition: any = null;
  private isCapturing: boolean = false;
  private silenceTimer: NodeJS.Timeout | null = null;
  private silenceTimeoutMs: number = 3000; // Auto-stop threshold

  constructor() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
    }
  }

  public isSupported(): boolean {
    return !!this.recognition;
  }

  public start(config: SpeechToTextConfig): void {
    if (!this.isSupported()) {
      config.onError?.(new Error("Web Speech Recognition API is not supported in this browser."));
      return;
    }

    if (this.isCapturing) {
      this.stop();
    }

    this.isCapturing = true;
    this.recognition.lang = config.language || "en-US";
    this.recognition.interimResults = config.interimResults !== false;
    this.recognition.maxAlternatives = config.maxAlternatives || 1;
    this.recognition.continuous = config.continuous !== false;

    this.recognition.onresult = (event: any) => {
      this.resetSilenceTimer(config);
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        config.onResult(finalTranscript.trim(), true);
      } else if (interimTranscript) {
        config.onResult(interimTranscript.trim(), false);
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error("[SpeechToText] Recognition error:", event.error);
      config.onError?.(event);
      this.stop();
    };

    this.recognition.onend = () => {
      this.isCapturing = false;
      this.clearSilenceTimer();
      config.onEnd?.();
    };

    try {
      this.recognition.start();
      this.resetSilenceTimer(config);
    } catch (err) {
      config.onError?.(err);
      this.stop();
    }
  }

  public stop(): void {
    if (this.recognition && this.isCapturing) {
      try {
        this.recognition.stop();
      } catch (err) {
        console.error("[SpeechToText] Error stopping recognition:", err);
      }
    }
    this.isCapturing = false;
    this.clearSilenceTimer();
  }

  private resetSilenceTimer(config: SpeechToTextConfig): void {
    this.clearSilenceTimer();
    this.silenceTimer = setTimeout(() => {
      console.log("[SpeechToText] Silent gap detected; stopping automatically.");
      this.stop();
    }, this.silenceTimeoutMs);
  }

  private clearSilenceTimer(): void {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }
}

export const speechToTextService = new SpeechToTextService();

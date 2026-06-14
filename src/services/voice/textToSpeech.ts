/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TextToSpeechConfig {
  voiceName?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  rate?: number;
  pitch?: number;
  volume?: number;
  useBackend?: boolean;
}

export class TextToSpeechService {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;

  /**
   * Speaks the provided text content.
   * If useBackend is enabled, it attempts to fetch high-fidelity PCM audio from
   * the premium Gemini TTS engine backend. Otherwise, it falls back to on-device synthesis.
   */
  public async speak(text: string, config: TextToSpeechConfig = {}): Promise<void> {
    this.cancel();

    const textToRead = this.cleanMarkdown(text);

    if (config.useBackend !== false) {
      try {
        const response = await fetch("/api/voice/tts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: textToRead,
            voice: config.voiceName || "Zephyr",
          }),
        });

        if (response.ok) {
          const result = await response.json();
          const audioPayload = result.audio || result.base64Audio;
          if (audioPayload) {
            // Reconstruct proper base64 data uri for audio playback
            const audioDataUri = `data:audio/wav;base64,${audioPayload}`;
            this.currentAudioElement = new Audio(audioDataUri);
            this.currentAudioElement.volume = config.volume ?? 1.0;
            await this.currentAudioElement.play();
            return;
          }
        }
      } catch (backendError) {
        console.warn("[TextToSpeech] Backend premium TTS failed, falling back to local synthesis:", backendError);
      }
    }

    // Local Native Speech Synthesis fallback
    if (typeof window !== "undefined" && window.speechSynthesis) {
      this.currentUtterance = new SpeechSynthesisUtterance(textToRead);
      this.currentUtterance.volume = config.volume ?? 1.0;
      this.currentUtterance.rate = config.rate ?? 1.0;
      this.currentUtterance.pitch = config.pitch ?? 1.0;

      // Select matching visual voice in system if found
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // Find best available English speaker
        const englishVoice = voices.find((v) => v.lang.startsWith("en")) || voices[0];
        this.currentUtterance.voice = englishVoice;
      }

      window.speechSynthesis.speak(this.currentUtterance);
    } else {
      console.error("[TextToSpeech] Local synthesis output is not supported in this browser environment.");
    }
  }

  /**
   * Instantly stops any ongoing spoken outputs.
   */
  public cancel(): void {
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
  }

  /**
   * Helper that strips markdown tags, lists, and code blocks to avoid robotic recitation.
   */
  private cleanMarkdown(rawText: string): string {
    return rawText
      .replace(/```[\s\S]*?```/g, "[Codeblock skipped]") // Skip raw code blocks
      .replace(/`([^`]+)`/g, "$1") // Strip backticks
      .replace(/[*_~#\-+>]/g, "") // Strip typical markdown characters
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // Simplify hyperlinks
      .replace(/\s+/g, " ")
      .trim();
  }
}

export const textToSpeechService = new TextToSpeechService();

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from "react";
import { speechToTextService } from "../services/voice/speechToText";
import { textToSpeechService } from "../services/voice/textToSpeech";

export function useVoice(language: string = "en-US") {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startListening = useCallback(() => {
    setError(null);
    setTranscript("");
    setIsListening(true);

    speechToTextService.start({
      language,
      interimResults: true,
      continuous: false,
      onResult: (text, isFinal) => {
        setTranscript(text);
      },
      onError: (err) => {
        console.error("[useVoice] STT error:", err);
        setError("Could not transcribe speech. Verify microphone permissions.");
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
      },
    });
  }, [language]);

  const stopListening = useCallback(() => {
    speechToTextService.stop();
    setIsListening(false);
  }, []);

  const speak = useCallback(async (text: string, voiceName?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr') => {
    setIsSpeaking(true);
    try {
      await textToSpeechService.speak(text, { voiceName, useBackend: true });
    } catch (err: any) {
      setError(err.message || "Failed to finalize audio output.");
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    textToSpeechService.cancel();
    setIsSpeaking(false);
  }, []);

  // Guarantee stopping of audio when the hook/parent unmounts
  useEffect(() => {
    return () => {
      speechToTextService.stop();
      textToSpeechService.cancel();
    };
  }, []);

  return {
    isListening,
    transcript,
    isSpeaking,
    error,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}

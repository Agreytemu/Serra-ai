/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, Square, HelpCircle } from "lucide-react";
import { useVoice } from "../../hooks/useVoice";

interface VoiceRecorderProps {
  onTranscriptComplete: (text: string) => void;
  language?: string;
  voiceName?: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onTranscriptComplete,
  language = "en-US",
  voiceName = "Zephyr",
}) => {
  const {
    isListening,
    transcript,
    isSpeaking,
    error,
    startListening,
    stopListening,
    stopSpeaking,
  } = useVoice(language);

  const prevIsListeningRef = useRef(isListening);

  // When listening completes (transitions from true to false) and we have a transcript content, dispatch it
  useEffect(() => {
    if (prevIsListeningRef.current && !isListening && transcript.trim()) {
      onTranscriptComplete(transcript);
    }
    prevIsListeningRef.current = isListening;
  }, [isListening, transcript, onTranscriptComplete]);

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      startListening();
    }
  };

  return (
    <div id="totoo-voice-record-widget" className="flex flex-col items-center justify-center p-4 bg-zinc-950 border border-zinc-800 rounded-xl relative overflow-hidden max-w-sm w-full mx-auto shadow-2xl">
      {/* Soundwave background layer during audio synthesis */}
      {isListening && (
        <div className="absolute inset-0 flex items-center justify-center gap-1 opacity-10 pointer-events-none">
          <div className="w-1 h-12 bg-white rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
          <div className="w-1 h-16 bg-white rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
          <div className="w-1 h-20 bg-white rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
          <div className="w-1 h-24 bg-white rounded-full animate-pulse" style={{ animationDelay: '450ms' }} />
          <div className="w-1 h-14 bg-white rounded-full animate-pulse" style={{ animationDelay: '600ms' }} />
        </div>
      )}

      {/* Primary visual command controller */}
      <div className="flex items-center gap-4 z-10">
        <button
          id="totoo-mic-trigger-btn"
          onClick={handleMicToggle}
          className={`relative p-4 rounded-full border transition-all duration-300 transform active:scale-95 ${
            isListening
              ? "bg-red-500/20 border-red-500 text-red-500 shadow-lg shadow-red-500/10 animate-pulse"
              : "bg-zinc-900 border-zinc-700 hover:border-zinc-500 text-zinc-300"
          }`}
          title={isListening ? "Stop voice listening pipeline" : "Commence neural speech-to-text input"}
        >
          {isListening ? (
            <MicOff className="w-6 h-6" />
          ) : (
            <Mic className="w-6 h-6 animate-pulse" />
          )}
        </button>

        {isSpeaking && (
          <button
            id="totoo-mute-speaker-btn"
            onClick={stopSpeaking}
            className="p-3 bg-zinc-900 border border-zinc-700 rounded-full text-zinc-300 hover:text-white hover:border-zinc-500 hover:bg-zinc-800 transition-all duration-200"
            title="Silence AI audio output speaker"
          >
            <Square className="w-4 h-4 text-amber-500" />
          </button>
        )}
      </div>

      <div className="mt-3 text-center z-10 w-full min-h-[44px]">
        {isListening ? (
          <div className="text-xs text-zinc-400 font-mono flex flex-col items-center gap-1">
            <span className="text-red-500 font-medium">● NEURAL RECEIVER LIVE</span>
            <p className="text-sm font-sans text-zinc-200 italic max-w-xs px-2 line-clamp-2">
              {transcript || "Listening to speech..."}
            </p>
          </div>
        ) : isSpeaking ? (
          <div className="text-xs text-zinc-400 font-mono flex items-center justify-center gap-2">
            <Volume2 className="w-4 h-4 text-green-500 animate-bounce" />
            <span className="text-zinc-300 font-sans">Streaming AI response voiceover ({voiceName})...</span>
          </div>
        ) : (
          <div className="text-xs text-zinc-500 font-mono flex flex-col items-center">
            <span>READY FOR SOUND INPUT</span>
            <span className="text-[10px] text-zinc-650 mt-0.5">Click micro-controller to begin transcription</span>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 font-mono mt-2 px-3 leading-tight">{error}</p>
        )}
      </div>
    </div>
  );
};

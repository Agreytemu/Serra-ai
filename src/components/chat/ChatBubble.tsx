/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Message, AISettings } from "../../types";
import { UserBubble } from "./UserBubble";
import { AssistantBubble } from "./AssistantBubble";

export interface ChatBubbleProps {
  message: Message;
  index: number;
  settings: AISettings;
  isLast?: boolean;
  isStreaming?: boolean;
  onRegenerateLast?: () => void;
  onSaveFact?: (factText: string) => void;
  onSpeakMessage?: (message: Message) => void;
  speakingMessageId?: string | null;
  className?: string;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  index,
  settings,
  isLast = false,
  isStreaming = false,
  onRegenerateLast,
  onSaveFact,
  onSpeakMessage,
  speakingMessageId,
  className,
}) => {
  const isAssistant = message.role === "assistant" || message.role === "model";

  if (isAssistant) {
    return (
      <AssistantBubble
        message={message}
        index={index}
        settings={settings}
        isLast={isLast}
        isStreaming={isStreaming}
        onRegenerateLast={onRegenerateLast}
        onSaveFact={onSaveFact}
        onSpeakMessage={onSpeakMessage}
        speakingMessageId={speakingMessageId}
        className={className}
      />
    );
  }

  return (
    <UserBubble
      message={message}
      className={className}
    />
  );
};

export default ChatBubble;

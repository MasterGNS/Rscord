import { useCallback } from "react";
import { useMessageStore } from "../stores/messageStore";
import { messagesAPI } from "../services/api";
import { messageSocketService } from "../services/socket";

export const useReactions = (guildId: string, channelId: string) => {
  const { updateMessage, messages } = useMessageStore();

  const addReaction = useCallback(
    async (messageId: string, emoji: string) => {
      try {
        await messagesAPI.addReaction(guildId, channelId, messageId, emoji);
        messageSocketService.onReactionAdd((data) => {
          if (data.messageId === messageId) {
            const message = messages.find((m) => m.id === messageId);
            if (message) {
              updateMessage(messageId, {
                ...message,
                reactions: [
                  ...(message.reactions || []),
                  {
                    id: `${messageId}-${emoji}-${data.userId}`,
                    messageId,
                    userId: data.userId,
                    emoji,
                    createdAt: new Date().toISOString(),
                  },
                ],
              });
            }
          }
        });
      } catch (error) {
        console.error("Failed to add reaction:", error);
      }
    },
    [guildId, channelId, updateMessage, messages],
  );

  const removeReaction = useCallback(
    async (messageId: string, emoji: string) => {
      try {
        await messagesAPI.removeReaction(guildId, channelId, messageId, emoji);
        const message = messages.find((m) => m.id === messageId);
        if (message) {
          updateMessage(messageId, {
            ...message,
            reactions: (message.reactions || []).filter(
              (r) => r.emoji !== emoji,
            ),
          });
        }
      } catch (error) {
        console.error("Failed to remove reaction:", error);
      }
    },
    [guildId, channelId, messages, updateMessage],
  );

  return {
    addReaction,
    removeReaction,
  };
};

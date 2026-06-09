import { useEffect, useCallback } from "react";
import { useMessageStore } from "../stores/messageStore";
import { useChannelStore } from "../stores/channelStore";
import { messageSocketService } from "../services/socket";
import { messagesAPI } from "../services/api";
import { Message } from "../types";

export const useMessages = (guildId: string, channelId: string) => {
  const { messages, setMessages, addMessage, removeMessage, updateMessage } =
    useMessageStore();

  const loadMessages = useCallback(
    async (limit = 50, offset = 0) => {
      try {
        const response = await messagesAPI.getMessages(
          guildId,
          channelId,
          limit,
          offset,
        );
        if (offset === 0) {
          setMessages(response.data);
        } else {
          useMessageStore.setState((state) => ({
            messages: [...response.data, ...state.messages],
          }));
        }
      } catch (error) {
        console.error("Failed to load messages:", error);
      }
    },
    [guildId, channelId, setMessages],
  );

  const sendMessage = useCallback(
    async (content: string, fileId?: string) => {
      try {
        const response = await messagesAPI.createMessage(guildId, channelId, {
          content,
          fileId,
        });
        addMessage(response.data);
      } catch (error) {
        console.error("Failed to send message:", error);
      }
    },
    [guildId, channelId, addMessage],
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      try {
        await messagesAPI.deleteMessage(guildId, channelId, messageId);
        removeMessage(messageId);
      } catch (error) {
        console.error("Failed to delete message:", error);
      }
    },
    [guildId, channelId, removeMessage],
  );

  const editMessage = useCallback(
    async (messageId: string, content: string) => {
      try {
        const response = await messagesAPI.updateMessage(
          guildId,
          channelId,
          messageId,
          { content },
        );
        updateMessage(messageId, response.data);
      } catch (error) {
        console.error("Failed to edit message:", error);
      }
    },
    [guildId, channelId, updateMessage],
  );

  useEffect(() => {
    loadMessages();

    messageSocketService.subscribeToChannel(channelId, (message: Message) => {
      addMessage(message);
    });

    messageSocketService.onMessageDelete((data) => {
      removeMessage(data.messageId);
    });

    messageSocketService.onMessageUpdate((data) => {
      updateMessage(data.messageId, data.message);
    });

    return () => {
      messageSocketService.unsubscribeFromChannel(channelId);
    };
  }, [channelId, loadMessages, addMessage, removeMessage, updateMessage]);

  return {
    messages,
    loadMessages,
    sendMessage,
    deleteMessage,
    editMessage,
  };
};

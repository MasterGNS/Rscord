import { io, Socket } from "socket.io-client";
import { Message, VoiceParticipant } from "../types";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

let messagesSocket: Socket | null = null;
let voiceSocket: Socket | null = null;

export const messageSocketService = {
  connect: (token: string) => {
    if (messagesSocket?.connected) return messagesSocket;

    messagesSocket = io(`${SOCKET_URL}/messages`, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    messagesSocket.on("connect", () => {
      console.log("Messages socket connected");
    });

    messagesSocket.on("disconnect", () => {
      console.log("Messages socket disconnected");
    });

    return messagesSocket;
  },

  disconnect: () => {
    if (messagesSocket) {
      messagesSocket.disconnect();
      messagesSocket = null;
    }
  },

  on: (event: string, callback: (...args: any[]) => void) => {
    if (!messagesSocket) return;
    messagesSocket.on(event, callback);
  },

  off: (event: string, callback: (...args: any[]) => void) => {
    if (!messagesSocket) return;
    messagesSocket.off(event, callback);
  },

  subscribeToChannel: (
    channelId: string,
    callback: (message: Message) => void,
  ) => {
    if (!messagesSocket) return;
    messagesSocket.emit("subscribe", { channelId });
    messagesSocket.on(`channel:${channelId}:message`, callback);
  },

  unsubscribeFromChannel: (channelId: string) => {
    if (!messagesSocket) return;
    messagesSocket.emit("unsubscribe", { channelId });
    messagesSocket.off(`channel:${channelId}:message`);
  },

  sendMessage: (channelId: string, message: Partial<Message>) => {
    if (!messagesSocket) return;
    messagesSocket.emit("message:send", { channelId, ...message });
  },

  onMessageUpdate: (
    callback: (data: { messageId: string; message: Message }) => void,
  ) => {
    if (!messagesSocket) return;
    messagesSocket.on("message:update", callback);
  },

  onMessageDelete: (callback: (data: { messageId: string }) => void) => {
    if (!messagesSocket) return;
    messagesSocket.on("message:delete", callback);
  },

  onReactionAdd: (
    callback: (data: {
      messageId: string;
      emoji: string;
      userId: string;
    }) => void,
  ) => {
    if (!messagesSocket) return;
    messagesSocket.on("reaction:add", callback);
  },

  onReactionRemove: (
    callback: (data: {
      messageId: string;
      emoji: string;
      userId: string;
    }) => void,
  ) => {
    if (!messagesSocket) return;
    messagesSocket.on("reaction:remove", callback);
  },

  onUserTyping: (
    callback: (data: { userId: string; username: string }) => void,
  ) => {
    if (!messagesSocket) return;
    messagesSocket.on("user:typing", callback);
  },

  sendTyping: (channelId: string, userId: string, username: string) => {
    if (!messagesSocket) return;
    messagesSocket.emit("user:typing", { channelId, userId, username });
  },
};

export const voiceSocketService = {
  connect: (token: string) => {
    if (voiceSocket?.connected) return voiceSocket;

    voiceSocket = io(`${SOCKET_URL}/voice`, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    voiceSocket.on("connect", () => {
      console.log("Voice socket connected");
    });

    voiceSocket.on("disconnect", () => {
      console.log("Voice socket disconnected");
    });

    return voiceSocket;
  },

  disconnect: () => {
    if (voiceSocket) {
      voiceSocket.disconnect();
      voiceSocket = null;
    }
  },

  joinVoiceRoom: (voiceRoomId: string) => {
    if (!voiceSocket) return;
    voiceSocket.emit("voice:join", { voiceRoomId });
  },

  leaveVoiceRoom: (voiceRoomId: string) => {
    if (!voiceSocket) return;
    voiceSocket.emit("voice:leave", { voiceRoomId });
  },

  sendTransport: (voiceRoomId: string, transport: any) => {
    if (!voiceSocket) return;
    voiceSocket.emit("voice:transport", { voiceRoomId, transport });
  },

  sendProducer: (voiceRoomId: string, producer: any) => {
    if (!voiceSocket) return;
    voiceSocket.emit("voice:producer", { voiceRoomId, producer });
  },

  sendConsumer: (voiceRoomId: string, consumer: any) => {
    if (!voiceSocket) return;
    voiceSocket.emit("voice:consumer", { voiceRoomId, consumer });
  },

  onParticipantJoined: (callback: (participant: VoiceParticipant) => void) => {
    if (!voiceSocket) return;
    voiceSocket.on("participant:joined", callback);
  },

  onParticipantLeft: (callback: (data: { userId: string }) => void) => {
    if (!voiceSocket) return;
    voiceSocket.on("participant:left", callback);
  },

  onTransportRequest: (callback: (data: any) => void) => {
    if (!voiceSocket) return;
    voiceSocket.on("voice:transport:request", callback);
  },

  onProducerRequest: (callback: (data: any) => void) => {
    if (!voiceSocket) return;
    voiceSocket.on("voice:producer:request", callback);
  },

  onConsumerRequest: (callback: (data: any) => void) => {
    if (!voiceSocket) return;
    voiceSocket.on("voice:consumer:request", callback);
  },

  onSpeakingStatusChange: (
    callback: (data: { userId: string; isSpeaking: boolean }) => void,
  ) => {
    if (!voiceSocket) return;
    voiceSocket.on("user:speaking", callback);
  },
};

export default {
  messageSocketService,
  voiceSocketService,
};

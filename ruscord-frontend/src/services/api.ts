import axios, { AxiosInstance, AxiosError } from "axios";
import {
  User,
  LoginResponse,
  Message,
  Guild,
  Channel,
  Invitation,
  Ban,
  GuildRole,
  GuildMember,
  ChannelMember,
} from "../types";
import { useAuthStore } from "../stores/authStore";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token
apiClient.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore.getState();
    const token = authStore.accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor for token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const response = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          {},
          {
            withCredentials: true,
          },
        );

        const { accessToken } = response.data;
        const authStore = useAuthStore.getState();
        authStore.setAccessToken(accessToken);

        apiClient.defaults.headers.common["Authorization"] =
          `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        const authStore = useAuthStore.getState();
        authStore.logout();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  signup: (username: string, email: string, password: string) =>
    apiClient.post<LoginResponse>("/auth/signup", {
      username,
      email,
      password,
    }),
  login: (email: string, password: string) =>
    apiClient.post<LoginResponse>("/auth/login", { email, password }),
  refresh: () => apiClient.post("/auth/refresh"),
  logout: () => apiClient.post("/auth/logout"),
};

// Users API
export const usersAPI = {
  getProfile: () => apiClient.get<User>("/users/me"),
  updateProfile: (data: Partial<User>) =>
    apiClient.patch<User>("/users/me", data),
  deleteAccount: () => apiClient.delete("/users/me"),
  changePassword: (
    oldPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) =>
    apiClient.post("/users/me/change-password", {
      oldPassword,
      newPassword,
      confirmPassword,
    }),
  changeUsername: (newUsername: string) =>
    apiClient.patch("/users/me/change-username", { newUsername }),
};

// Guilds API
export const guildsAPI = {
  getGuilds: () => apiClient.get<Guild[]>("/guilds"),
  createGuild: (data: {
    name: string;
    description?: string;
    isPrivate?: boolean;
  }) => apiClient.post<Guild>("/guilds", data),
  getGuild: (guildId: string) => apiClient.get<Guild>(`/guilds/${guildId}`),
  updateGuild: (guildId: string, data: Partial<Guild>) =>
    apiClient.patch<Guild>(`/guilds/${guildId}`, data),
  deleteGuild: (guildId: string) => apiClient.delete(`/guilds/${guildId}`),
  leaveGuild: (guildId: string) => apiClient.post(`/guilds/${guildId}/leave`),

  // Invitations
  sendInvitation: (guildId: string, userId: string) =>
    apiClient.post(`/guilds/${guildId}/invite/${userId}`),
  acceptInvitation: (code: string) =>
    apiClient.post(`/guilds/invite/accept/${code}`),

  // Members
  getMembers: (guildId: string) =>
    apiClient.get<GuildMember[]>(`/guilds/${guildId}/members`),
  updateMemberRole: (
    guildId: string,
    memberId: string,
    data: { role: string; permissions?: any },
  ) =>
    apiClient.patch<GuildMember>(
      `/guilds/${guildId}/members/${memberId}/role`,
      data,
    ),
  removeMember: (guildId: string, userId: string) =>
    apiClient.delete(`/guilds/${guildId}/members/${userId}`),

  // Roles
  getRoles: (guildId: string) =>
    apiClient.get<GuildRole[]>(`/guilds/${guildId}/roles`),
  createRole: (guildId: string, data: { name: string; permissions: number }) =>
    apiClient.post<GuildRole>(`/guilds/${guildId}/roles`, data),
  updateRole: (guildId: string, roleId: string, data: Partial<GuildRole>) =>
    apiClient.patch<GuildRole>(`/guilds/${guildId}/roles/${roleId}`, data),
  deleteRole: (guildId: string, roleId: string) =>
    apiClient.delete(`/guilds/${guildId}/roles/${roleId}`),

  // Invitations
  getInvitations: (guildId: string) =>
    apiClient.get<Invitation[]>(`/guilds/${guildId}/invites`),
  createInvitation: (
    guildId: string,
    data?: { maxUses?: number; expiresIn?: number },
  ) => apiClient.post<Invitation>(`/guilds/${guildId}/invites`, data),
  joinByInvitation: (code: string) =>
    apiClient.post<Guild>(`/guilds/invites/${code}/join`),
  deleteInvitation: (guildId: string, inviteId: string) =>
    apiClient.delete(`/guilds/${guildId}/invites/${inviteId}`),

  // Bans
  getBans: (guildId: string) => apiClient.get<Ban[]>(`/guilds/${guildId}/bans`),
  banUser: (guildId: string, userId: string, reason?: string) =>
    apiClient.post<Ban>(`/guilds/${guildId}/bans`, { userId, reason }),
  unbanUser: (guildId: string, userId: string) =>
    apiClient.delete(`/guilds/${guildId}/bans/${userId}`),
};

// Channels API
export const channelsAPI = {
  getChannels: (guildId: string) =>
    apiClient.get<Channel[]>(`/guilds/${guildId}/channels`),
  createChannel: (
    guildId: string,
    data: { name: string; type: string; description?: string },
  ) => apiClient.post<Channel>(`/guilds/${guildId}/channels`, data),
  getChannel: (guildId: string, channelId: string) =>
    apiClient.get<Channel>(`/guilds/${guildId}/channels/${channelId}`),
  updateChannel: (guildId: string, channelId: string, data: Partial<Channel>) =>
    apiClient.patch<Channel>(`/guilds/${guildId}/channels/${channelId}`, data),
  deleteChannel: (guildId: string, channelId: string) =>
    apiClient.delete(`/guilds/${guildId}/channels/${channelId}`),

  // Members
  getMembers: (guildId: string, channelId: string) =>
    apiClient.get<ChannelMember[]>(
      `/guilds/${guildId}/channels/${channelId}/members`,
    ),
  addMember: (guildId: string, channelId: string, userId: string) =>
    apiClient.post(`/guilds/${guildId}/channels/${channelId}/members`, {
      userId,
    }),
  removeMember: (guildId: string, channelId: string, userId: string) =>
    apiClient.delete(
      `/guilds/${guildId}/channels/${channelId}/members/${userId}`,
    ),
};

// Messages API
export const messagesAPI = {
  getMessages: (guildId: string, channelId: string, limit = 50, offset = 0) =>
    apiClient.get<Message[]>(`/channels/${channelId}/messages`, {
      params: { limit, offset },
    }),
  createMessage: (
    guildId: string,
    channelId: string,
    data: FormData | { content: string; fileId?: string },
  ) =>
    apiClient.post<Message>(`/channels/${channelId}/messages`, data, {
      headers:
        data instanceof FormData
          ? { "Content-Type": "multipart/form-data" }
          : undefined,
    }),
  updateMessage: (
    guildId: string,
    channelId: string,
    messageId: string,
    data: { content: string },
  ) =>
    apiClient.patch<Message>(
      `/channels/${channelId}/messages/${messageId}`,
      data,
    ),
  deleteMessage: (guildId: string, channelId: string, messageId: string) =>
    apiClient.delete(`/channels/${channelId}/messages/${messageId}`),

  // Reactions
  addReaction: (
    guildId: string,
    channelId: string,
    messageId: string,
    emoji: string,
  ) =>
    apiClient.post(
      `/guilds/${guildId}/channels/${channelId}/messages/${messageId}/reactions`,
      { emoji },
    ),
  removeReaction: (
    guildId: string,
    channelId: string,
    messageId: string,
    emoji: string,
  ) =>
    apiClient.delete(
      `/guilds/${guildId}/channels/${channelId}/messages/${messageId}/reactions/${emoji}`,
    ),
};

// Files API
export const filesAPI = {
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/files/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getFile: (fileId: string) => apiClient.get(`/files/${fileId}`),
};

// Voice API
export const voiceAPI = {
  createVoiceRoom: (channelId: string) =>
    apiClient.post(`/voice/channels/${channelId}/rooms`),
  getVoiceRoom: (channelId: string) =>
    apiClient.get(`/voice/channels/${channelId}/rooms`),
  createOrGetRoom: (channelId: string) =>
    apiClient.post(`/voice/channels/${channelId}/rooms`),
  getVoiceParticipants: (voiceRoomId: string) =>
    apiClient.get(`/voice/rooms/${voiceRoomId}/participants`),
  joinVoiceRoom: (voiceRoomId: string) =>
    apiClient.post(`/voice/rooms/${voiceRoomId}/join`),
  leaveVoiceRoom: (voiceRoomId: string) =>
    apiClient.post(`/voice/rooms/${voiceRoomId}/leave`),
};

// Search API
export const searchAPI = {
  searchUsers: (query: string, limit = 20) =>
    apiClient.get<any>("/users/search", {
      params: { q: query, limit },
    }),
  searchChannels: (guildId: string, query: string, limit = 20) =>
    apiClient.get<Channel[]>(`/guilds/${guildId}/channels/search`, {
      params: { q: query, limit },
    }),
};

// DM API
export const dmAPI = {
  getDMs: () =>
    apiClient.get<{ status: number; dms: Channel[] }>("/users/me/dms"),
  createDM: (userId: string) =>
    apiClient.post<{ status: number; dm: Channel }>("/users/dms/create", {
      userId,
    }),
  getDMMessages: (dmChannelId: string, limit = 50, offset = 0) =>
    apiClient.get<Message[]>(`/channels/${dmChannelId}/messages`, {
      params: { limit, offset },
    }),
  sendDMMessage: (dmChannelId: string, content: string) =>
    apiClient.post<Message>(`/channels/${dmChannelId}/messages`, { content }),
};

export default apiClient;

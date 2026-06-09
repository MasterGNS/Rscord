// API Response Types
export interface LoginResponse {
  status?: number;
  accessToken: string;
  user: User;
}

export interface RefreshTokenResponse {
  accessToken: string;
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
}

// User Types
export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export enum UserStatus {
  ONLINE = "online",
  IDLE = "idle",
  DND = "dnd", // do not disturb
  OFFLINE = "offline",
}

// Guild Types
export interface Guild {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface GuildMember {
  id: string;
  guildId: string;
  userId: string;
  user?: User;
  roleId?: string;
  joinedAt: string;
}

export interface GuildRole {
  id: string;
  guildId: string;
  name: string;
  color?: string;
  permissions: number;
  createdAt: string;
}

export interface Invitation {
  id: string;
  guildId: string;
  code: string;
  createdBy: string;
  expiresAt?: string;
  maxUses?: number;
  uses: number;
  createdAt: string;
}

export interface Ban {
  id: string;
  guildId: string;
  userId: string;
  reason?: string;
  bannedBy: string;
  createdAt: string;
}

// Channel Types
export interface Channel {
  id: string;
  guildId: string;
  name: string;
  description?: string;
  type: ChannelType;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export enum ChannelType {
  TEXT = "text",
  VOICE = "voice",
}

export interface ChannelMember {
  id: string;
  channelId: string;
  userId: string;
  joinedAt: string;
}

// Message Types
export interface Message {
  id: string;
  channelId: string;
  authorId?: string;
  author?: User;
  content: string;
  fileId?: string;
  file?: File;
  reactions?: Reaction[];
  createdAt: string;
  updatedAt: string;
}

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: string;
}

// File Types
export interface File {
  id: string;
  userId: string;
  filename: string;
  mimeType: string;
  size: number;
  s3Url: string;
  createdAt: string;
}

// Voice Types
export interface VoiceRoom {
  id: string;
  channelId: string;
  createdAt: string;
  updatedAt: string;
}

export interface VoiceParticipant {
  id: string;
  voiceRoomId: string;
  userId: string;
  user?: User;
  joinedAt: string;
  isSpeaking?: boolean;
  isAudioEnabled?: boolean;
  isVideoEnabled?: boolean;
  username?: string;
}

// WebSocket Types
export interface WebSocketMessage {
  type: string;
  data: any;
}

// Store Types
export interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setIsAuthenticated: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

export interface GuildStore {
  guilds: Guild[];
  currentGuild: Guild | null;
  members: GuildMember[];
  roles: GuildRole[];
  isLoading: boolean;
  error: string | null;
  setGuilds: (guilds: Guild[]) => void;
  setCurrentGuild: (guild: Guild | null) => void;
  setMembers: (members: GuildMember[]) => void;
  setRoles: (roles: GuildRole[]) => void;
  addGuild: (guild: Guild) => void;
  removeGuild: (guildId: string) => void;
}

export interface ChannelStore {
  channels: Channel[];
  currentChannel: Channel | null;
  members: ChannelMember[];
  isLoading: boolean;
  error: string | null;
  setChannels: (channels: Channel[]) => void;
  setCurrentChannel: (channel: Channel | null) => void;
  setMembers: (members: ChannelMember[]) => void;
}

export interface MessageStore {
  messages: Message[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateMessage: (messageId: string, message: Message) => void;
  removeMessage: (messageId: string) => void;
  prependMessages: (messages: Message[]) => void;
}

export interface VoiceStore {
  isInVoiceChannel: boolean;
  voiceParticipants: VoiceParticipant[];
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isSpeaking: boolean;
  setIsInVoiceChannel: (value: boolean) => void;
  setVoiceParticipants: (participants: VoiceParticipant[]) => void;
  addVoiceParticipant: (participant: VoiceParticipant) => void;
  removeVoiceParticipant: (userId: string) => void;
  setIsAudioEnabled: (value: boolean) => void;
  setIsVideoEnabled: (value: boolean) => void;
  setIsSpeaking: (value: boolean) => void;
}

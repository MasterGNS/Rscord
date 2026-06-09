export enum UserStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
  IDLE = 'idle',
  DND = 'dnd',
}

export enum ChannelType {
  TEXT = 'text',
  VOICE = 'voice',
  DM = 'dm',
}

export enum GuildRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  MEMBER = 'member',
}

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  BAN = 'ban',
  MUTE = 'mute',
  KICK = 'kick',
  OTHER = 'other',
}

export enum TargetType {
  USER = 'user',
  GUILD = 'guild',
  CHANNEL = 'channel',
  MESSAGE = 'message',
  VOICE_ROOM = 'voice_room',
  FILE = 'file',
}

/**
 * Permissions shape (concrete, no any). Можно расширять по флагам.
 */
export interface Permissions {
  manageGuild?: boolean;
  manageChannels?: boolean;
  kickMembers?: boolean;
  banMembers?: boolean;
  manageMessages?: boolean;
  manageRoles?: boolean;
}

/**
 * Metadata хранящееся в File (S3)
 */
export interface FileMeta {
  key?: string; // S3 key
  url?: string; // публичный или presigned url
  fileName: string;
  mimeType: string;
  size: number; // байты
  width?: number | null;
  height?: number | null;
}

/**
 * Кусок данных, который может храниться в voiceRoom.serverData (jsonb)
 */
export interface VoiceServerData {
  routerId?: string;
  transportIds?: Record<string, string>;
  mediasoupInfo?: Record<string, any>;
}

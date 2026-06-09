import { IsUUID, IsOptional, IsString, IsArray } from 'class-validator';

export class CreateMessageDto {
  @IsUUID()
  channelId: string;

  @IsOptional()
  @IsUUID()
  authorId?: string | null;

  @IsOptional()
  @IsString()
  content?: string | null;

  @IsOptional()
  @IsUUID()
  replyToId?: string | null;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  attachments?: string[];
}

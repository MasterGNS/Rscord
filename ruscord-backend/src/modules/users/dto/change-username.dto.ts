import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class ChangeUsernameDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(32)
  newUsername: string;
}

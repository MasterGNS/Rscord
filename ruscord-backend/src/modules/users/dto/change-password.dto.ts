import {
  IsString,
  IsNotEmpty,
  IsStrongPassword,
  MinLength,
} from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  oldPassword: string;

  @IsNotEmpty()
  @IsString()
  @IsStrongPassword()
  newPassword: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  confirmPassword: string;
}

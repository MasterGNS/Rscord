import {
  Controller,
  Get,
  Post,
  Body,
  Res,
  HttpStatus,
  UnauthorizedException,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import type { Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayloadInterface } from 'src/common/interfaces';
import { FileInterceptor } from '@nestjs/platform-express';
import { AvatarPipe } from '../files/pipes/avatar.pipe';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Post('signup')
  // @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar'))
  async signUp(
    @UploadedFile(new AvatarPipe())
    avatar: Express.Multer.File | null,
    @Body() createUserDto: CreateUserDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.signUp(createUserDto, avatar);
    response.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return {
      status: HttpStatus.OK,
      avatarLink: result.avatarLink,
      user: result.user,
      accessToken: result.accessToken,
    };
  }

  @Public()
  @Post('login')
  async logIn(
    @Body() loginDto: { email?: string; username?: string; password: string },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.logIn(loginDto);
    response.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return {
      status: HttpStatus.OK,
      user: result.user,
      accessToken: result.accessToken,
    };
  }

  @Public()
  @Get('refresh')
  async refreshToken(@Res({ passthrough: true }) response: Response) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const oldRefreshToken: string = response.req.cookies?.refreshToken;
    if (!oldRefreshToken) {
      return {
        status: HttpStatus.UNAUTHORIZED,
        message: 'Refresh token not found',
      };
    }
    let payload: JwtPayloadInterface;
    try {
      payload = await this.jwtService.verifyAsync(oldRefreshToken, {
        secret: this.configService.get('JWT_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
    const { accessToken, refreshToken } = await this.authService.refreshToken(
      payload.sub,
      payload.username,
    );
    response.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return {
      status: HttpStatus.OK,
      accessToken,
    };
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('refreshToken');
    return {
      status: HttpStatus.OK,
      message: 'Logout successful',
    };
  }
}

/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}
  async signUp(
    createUserDto: CreateUserDto,
    avatar: Express.Multer.File | null,
  ) {
    const result = await this.usersService.createUser(createUserDto, avatar);
    if (!result.user) {
      throw new HttpException('Forbiden', HttpStatus.FORBIDDEN);
    }
    const { password: userPassword, ...user } = result.user;

    const payload = {
      sub: user.id,
      username: user.username,
    };
    return {
      user,
      avatarLink: result.link,
      accessToken: await this.jwtService.signAsync(payload),
      refreshToken: await this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get('REFRESH_EXCPIRES_IN'),
      }),
    };
  }

  async logIn(loginDto: LoginDto) {
    const { username, password, email } = loginDto;
    let result;

    // Try to find user by email first, then by username
    if (email) {
      result = await this.usersService.getUserByEmail(email);
    } else if (username) {
      result = await this.usersService.getUserbyUsername(username);
    } else {
      throw new HttpException(
        'Email or username required',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!result.user) {
      throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
    }
    const { password: userPassword, ...user } = result.user;
    if (!(await bcrypt.compare(password, userPassword))) {
      throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
    }
    const payload = {
      sub: user.id,
      username: user.username,
    };
    return {
      user,
      accessToken: await this.jwtService.signAsync(payload),
      refreshToken: await this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get('REFRESH_EXCPIRES_IN'),
      }),
    };
  }

  async refreshToken(userId: string, username: string) {
    const payload = {
      sub: userId,
      username: username,
    };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      refreshToken: await this.jwtService.signAsync(payload, {
        expiresIn: this.configService.get('REFRESH_EXCPIRES_IN'),
      }),
    };
  }
}

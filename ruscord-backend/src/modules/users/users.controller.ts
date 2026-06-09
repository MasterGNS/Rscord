import {
  Controller,
  Get,
  Param,
  Req,
  HttpStatus,
  Delete,
  Patch,
  Body,
  Query,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Public } from 'src/common/decorators/public.decorator';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ChangeUsernameDto } from './dto/change-username.dto';
import { JwtAuthGuard } from 'src/common/guards/jwtAuthGuard.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  async getUser(@Req() request) {
    const userId = request.user.sub;
    const user = await this.usersService.getUserbyId(userId);
    return { status: HttpStatus.OK, user };
  }

  @Public()
  @Get('search')
  async searchUsers(@Query('q') query: string, @Query('limit') limit?: string) {
    if (!query || query.trim().length === 0) {
      return { status: HttpStatus.OK, users: [] };
    }
    const limitNum = limit ? parseInt(limit, 10) : 20;
    const users = await this.usersService.searchUsers(query, limitNum);
    return { status: HttpStatus.OK, users };
  }

  @Public()
  @Get(':id')
  async getUserbyId(@Param('id') id: string) {
    const user = await this.usersService.getUserbyId(id);
    return { status: HttpStatus.OK, user };
  }

  @Delete('me')
  async deleteUser(@Req() request) {
    const userId = request.user.id;
    const result = await this.usersService.deleteUser(userId);
    return { status: HttpStatus.OK, userId: result.userId };
  }

  @Patch('me')
  async updateUser(@Req() request, @Body() updateUserDto: UpdateUserDto) {
    const userId = request.user.id;
    const result = await this.usersService.updateUser(userId, updateUserDto);
    return { status: HttpStatus.OK, userId: result.userId };
  }

  @Get('me/dms')
  async getDMs(@Req() request) {
    const userId = request.user.sub;
    const dms = await this.usersService.getDMs(userId);
    return { status: HttpStatus.OK, dms };
  }

  @Post('dms/create')
  async createDM(@Req() request, @Body() body: { userId: string }) {
    const userId = request.user.sub;
    const dm = await this.usersService.createDM(userId, body.userId);
    return { status: HttpStatus.OK, dm };
  }

  @Post('me/change-password')
  async changePassword(
    @Req() request,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const userId = request.user.id;
    if (changePasswordDto.newPassword !== changePasswordDto.confirmPassword) {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: 'Passwords do not match',
      };
    }
    const result = await this.usersService.changePassword(
      userId,
      changePasswordDto.oldPassword,
      changePasswordDto.newPassword,
    );
    return { status: HttpStatus.OK, ...result };
  }

  @Patch('me/change-username')
  async changeUsername(
    @Req() request,
    @Body() changeUsernameDto: ChangeUsernameDto,
  ) {
    const userId = request.user.id;
    const result = await this.usersService.changeUsername(
      userId,
      changeUsernameDto.newUsername,
    );
    return { status: HttpStatus.OK, ...result };
  }
}

import { Injectable, PipeTransform, BadRequestException } from '@nestjs/common';

@Injectable()
export class AvatarPipe implements PipeTransform {
  transform(file?: Express.Multer.File) {
    if (!file) return file;
    const maxSize = 2 * 1024 * 1024; // 2MB
    const allowed = ['image/jpeg', 'image/png'];

    if (file.size > maxSize) {
      throw new BadRequestException('Avatar > 2MB');
    }

    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('Only JPG / PNG allowed');
    }

    return file;
  }
}

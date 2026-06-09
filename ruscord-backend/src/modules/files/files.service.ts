import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { Express } from 'express';
import { File } from 'src/entities/file.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class FilesService implements OnModuleInit {
  private minioClient: Minio.Client;
  private bucketName: string;
  private readonly logger = new Logger(FilesService.name);

  constructor(
    private readonly configService: ConfigService,

    @InjectRepository(File)
    private readonly filesRepository: Repository<File>,
  ) {
    this.minioClient = new Minio.Client({
      endPoint: '' + this.configService.get('MINIO_ENDPOINT'),
      port: Number(this.configService.get('MINIO_PORT')),
      useSSL: this.configService.get('MINIO_USE_SSL') === 'true',
      accessKey: '' + this.configService.get('MINIO_ROOT_USER'),
      secretKey: '' + this.configService.get('MINIO_ROOT_PASSWORD'),
    });
    this.bucketName = '' + this.configService.get('MINIO_BUCKET');
  }

  async onModuleInit() {
    try {
      await this.createBucketIfNotExists();
      this.logger.log(`Ensured bucket exists: ${this.bucketName}`);
    } catch (err: any) {
      this.logger.warn(
        'Failed to ensure bucket exists: ' + (err?.message || err),
      );
    }
  }

  async createBucketIfNotExists() {
    const bucketExists = await this.minioClient.bucketExists(this.bucketName);
    if (!bucketExists) {
      await this.minioClient.makeBucket(this.bucketName, 'eu-west-1');
    }
  }

  async uploadFile(file: Express.Multer.File) {
    const fileMeta = {
      buffer: file.buffer,
      size: file.size,
      fileName: `${Date.now()}-${file.originalname}`,
    };

    await this.minioClient.putObject(
      this.bucketName,
      fileMeta.fileName,
      fileMeta.buffer,
      fileMeta.size,
      {
        'Content-Type': file.mimetype,
        'Content-Disposition': 'inline',
      },
    );
    const { buffer, ...resultfileMeta } = fileMeta;

    const newFileRecord = this.filesRepository.create({
      meta: resultfileMeta,
    });

    const resultFile = await this.filesRepository.save(newFileRecord);
    return {
      link: await this.getFileUrl(resultFile.id),
      file: resultFile,
    };
  }

  async getFileUrl(id: string) {
    const file = await this.filesRepository.findOne({ where: { id } });
    if (!file) {
      throw new BadRequestException();
    }
    const fileName = file.meta.fileName;
    return await this.minioClient.presignedUrl(
      'GET',
      this.bucketName,
      fileName,
    );
  }

  async deleteFile(fileName: string) {
    await this.minioClient.removeObject(this.bucketName, fileName);
  }
}

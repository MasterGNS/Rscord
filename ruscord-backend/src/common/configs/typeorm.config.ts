import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  console.log('PG CONFIG:', {
    host: configService.get<string>('PG_HOST'),
    port: configService.get<string>('PG_PORT'),
    username: configService.get<string>('PG_USERNAME'),
    password: configService.get<string>('PG_PASSWORD'),
    database: configService.get<string>('PG_DATABASE'),
  });

  return {
    type: 'postgres',
    host: configService.get<string>('PG_HOST') || 'localhost',
    port: Number(configService.get<number>('PG_PORT')),
    username: configService.get<string>('PG_USERNAME'),
    password: configService.get<string>('PG_PASSWORD'),
    database: configService.get<string>('PG_DATABASE'),
    autoLoadEntities: true,
    synchronize: true,
  };
};

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { IoAdapter } from '@nestjs/platform-socket.io';

class RedisIoAdapter extends IoAdapter {
  createIOServer(port: number, options?: any) {
    const server = super.createIOServer(port, options);
    try {
      // Dynamically require adapter so build doesn't fail if package missing
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const redisAdapter = require('socket.io-redis');
      const host = process.env.REDIS_HOST || '127.0.0.1';
      const portNum = parseInt(process.env.REDIS_PORT || '6379', 10);
      server.adapter(redisAdapter({ host, port: portNum }));
      // note: if you prefer @socket.io/redis-adapter + node-redis, replace above
    } catch (err) {
      // adapter not available or failed — continue without redis adapter
      // eslint-disable-next-line no-console
      console.warn(
        'socket.io redis adapter not configured:',
        err?.message || err,
      );
    }
    return server;
  }
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global prefix for API routes
  app.setGlobalPrefix('api');

  // Enable CORS with proper cookie support
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
  });

  app.use(cookieParser());
  app.useWebSocketAdapter(new RedisIoAdapter(app));
  await app.listen(3000);
}

bootstrap();

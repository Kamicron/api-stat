import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

dotenv.config();

async function bootstrap() {
  console.log('process.env.DB_PORT', process.env.DB_PORT);

  const app = await NestFactory.create(AppModule);

  const frontUrl = process.env.FRONT_URL ?? 'http://localhost:3000';
  app.enableCors({
    origin: frontUrl,
    credentials: true,
  });

  await app.listen(5001);
}
bootstrap();

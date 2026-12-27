import { ValidationPipe } from '@nestjs/common';

import { NestFactory } from '@nestjs/core';

import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

import { AppModule } from './app.module';

async function bootstrap() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  if (process.env.PUBLIC_DEMO_MODE === 'true' &&
      (!process.env.FRONTEND_ORIGIN || !process.env.FRONTEND_ORIGIN.startsWith('https://'))) {
    throw new Error('Public demo requires an explicit HTTPS FRONTEND_ORIGIN');
  }
  const app = await NestFactory.create(AppModule);

  // =========================================
  // VALIDATION
  // =========================================
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // =========================================
  // SWAGGER
  // =========================================
  const config = new DocumentBuilder()
    .setTitle('Marquei API')
    .setDescription('Salon scheduling platform API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document);

  // =========================================
  // CORS
  // =========================================
  // Keep the configured origin and permit the new, explicitly owned production alias.
  const origins = [process.env.FRONTEND_ORIGIN || "http://localhost:5173"];
  if (process.env.PUBLIC_DEMO_MODE === 'true' &&
      process.env.FRONTEND_ORIGIN === 'https://marquei-demo.vercel.app') {
    origins.push('https://marquei-dev.vercel.app');
  }
  app.enableCors({ origin: origins });

  const port = Number(process.env.PORT || 3000);
  await app.listen(port);

  console.log(`Application running on: http://localhost:${port}`);

  console.log(`Swagger running on: http://localhost:${port}/docs`);
}

bootstrap();

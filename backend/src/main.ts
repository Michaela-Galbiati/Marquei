import { ValidationPipe } from '@nestjs/common';

import { NestFactory } from '@nestjs/core';

import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

import { AppModule } from './app.module';

async function bootstrap() {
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
  app.enableCors();

  await app.listen(3000);

  console.log(`Application running on: http://localhost:3000`);

  console.log(`Swagger running on: http://localhost:3000/docs`);
}

bootstrap();

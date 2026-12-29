import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Enable CORS
  app.enableCors();

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global response interceptor
  app.useGlobalInterceptors(new TransformInterceptor());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger configuration - Unified API Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Rupa999 API')
    .setDescription('Complete API documentation for Rupa999 - Admin Panel and Mobile App')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Admin', 'Admin management endpoints')
    .addTag('Roles', 'Role management endpoints')
    .addTag('Routes', 'Route/menu management endpoints')
    .addTag('Permissions', 'Permission management endpoints')
    .addTag('Markets', 'Market management endpoints')
    .addTag('Market Results', 'Market result management endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Bids', 'Bid management endpoints')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig, {
    operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
  });

  // Include all endpoints in unified Swagger documentation
  SwaggerModule.setup('api-docs', app, swaggerDocument, {
    swaggerOptions: {
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger docs available at: http://localhost:${port}/api-docs`);
}
bootstrap();

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

export interface ErrorResponse {
  statusCode: number;
  success: boolean;
  message: string;
  error?: string;
  timestamp?: string;
  path?: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = 'Internal server error';
    let error: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as any;
        
        // Handle validation errors
        if (Array.isArray(responseObj.message)) {
          // Join validation error messages
          message = responseObj.message
            .map((msg: string) => msg)
            .join(', ');
        } else if (responseObj.message) {
          message = typeof responseObj.message === 'string' 
            ? responseObj.message 
            : JSON.stringify(responseObj.message);
        } else {
          message = exception.message || 'An error occurred';
        }
        
        error = responseObj.error || exception.name || 'Error';
      } else {
        message = exception.message || 'An error occurred';
      }
    } else if (exception instanceof Error) {
      message = exception.message || 'Internal server error';
      error = exception.name || 'Error';
    }

    // Ensure message is always a string
    if (Array.isArray(message)) {
      message = message.join(', ');
    }

    const errorResponse: ErrorResponse = {
      statusCode: status,
      success: false,
      message: message,
      error: error,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(errorResponse);
  }
}


import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T = any> {
  statusCode: number;
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((data) => {
        // If data is already in the correct format with statusCode and success, return it as is
        if (data && typeof data === 'object' && 'statusCode' in data && 'success' in data) {
          return data as ApiResponse<T>;
        }

        // Determine success based on status code
        const success = statusCode >= 200 && statusCode < 300;

        // Transform the response to include statusCode and success
        const transformedResponse: ApiResponse<T> = {
          statusCode,
          success,
        };

        // Handle different response structures
        if (data && typeof data === 'object') {
          // If data has a message property, use it
          if ('message' in data) {
            transformedResponse.message = data.message;
          }

          // Handle special cases like login response with access_token
          if ('access_token' in data) {
            // For login responses, include the entire data object
            Object.assign(transformedResponse, data);
            if (!transformedResponse.message && 'message' in data) {
              transformedResponse.message = data.message;
            }
          } else if ('data' in data) {
            // If data has a data property, use it
            transformedResponse.data = data.data;
            if (!transformedResponse.message && 'message' in data) {
              transformedResponse.message = data.message;
            }
            // Extract pagination if it exists and place it after data
            if ('pagination' in data) {
              transformedResponse.pagination = data.pagination;
            }
          } else {
            // If it's a plain object without message or data, treat it as the data
            // Check if it looks like it should be wrapped
            const hasDataProperties = Object.keys(data).some(
              (key) => key !== 'message' && key !== 'statusCode' && key !== 'success' && key !== 'pagination'
            );

            if (hasDataProperties) {
              // If it has properties other than message/pagination, wrap it
              // Extract pagination separately if it exists
              if ('pagination' in data) {
                const { pagination, ...restData } = data;
                transformedResponse.data = restData;
                transformedResponse.pagination = pagination;
              } else {
                transformedResponse.data = data;
              }
            } else {
              // Otherwise, include all properties
              Object.assign(transformedResponse, data);
            }
          }
        } else if (data !== null && data !== undefined) {
          // If data is a primitive value, wrap it
          transformedResponse.data = data as T;
        }

        // Set default message if not present
        if (!transformedResponse.message) {
          if (success) {
            const method = request.method.toUpperCase();
            switch (method) {
              case 'GET':
                transformedResponse.message = 'Data retrieved successfully';
                break;
              case 'POST':
                transformedResponse.message = 'Data created successfully';
                break;
              case 'PATCH':
              case 'PUT':
                transformedResponse.message = 'Data updated successfully';
                break;
              case 'DELETE':
                transformedResponse.message = 'Data deleted successfully';
                break;
              default:
                transformedResponse.message = 'Request successful';
            }
          } else {
            transformedResponse.message = 'Request failed';
          }
        }

        return transformedResponse;
      }),
    );
  }
}


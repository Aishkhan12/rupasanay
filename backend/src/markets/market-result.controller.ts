import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateMarketResultDto } from './dto/create-market-result.dto';
import { RevertMarketResultDto } from './dto/revert-market-result.dto';
import { UpdateMarketResultDto } from './dto/update-market-result.dto';
import { Session } from './market-result.schema';
import { MarketResultService } from './market-result.service';

@ApiTags('Market Results')
@Controller('market-results')
export class MarketResultController {
  constructor(private readonly marketResultService: MarketResultService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'add')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a new market result (or update if same marketsId and session is close)'
  })
  @ApiResponse({ status: 201, description: 'Market result successfully created or updated' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createMarketResultDto: CreateMarketResultDto,
    @GetUser() admin: AdminDocument,
  ) {


    if (createMarketResultDto.session === Session.OPEN) {

      await this.marketResultService.create(
        {
          date: createMarketResultDto.date,
          marketsId: createMarketResultDto.marketsId,
          session: Session.OPEN,
          percentage: createMarketResultDto.percentage,
          openPana: createMarketResultDto.pana,
          openDigit: createMarketResultDto.digit,
        },
        admin._id.toString(),
      );

    } else if (createMarketResultDto.session === Session.CLOSE) {
      // Find existing result for this market and date to update
      const existingResult = await this.marketResultService.findAll({
        marketsId: createMarketResultDto.marketsId,
        date: createMarketResultDto.date,
        session: Session.OPEN,
      });
      // Update existing OPEN result to CLOSE
      await this.marketResultService.update(
        existingResult.data[0]._id.toString(),
        {
          date: createMarketResultDto.date,
          marketsId: createMarketResultDto.marketsId,
          session: Session.CLOSE,
          percentage: createMarketResultDto.percentage,
          closePana: createMarketResultDto.pana,
          closeDigit: createMarketResultDto.digit,
        },
        admin._id.toString(),
      )

    }

    return {
      message: 'Market result created successfully',
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all market results with optional filters and pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'marketsId', required: false, description: 'Filter by market ID' })
  @ApiQuery({ name: 'date', required: false, description: 'Filter by date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'session', required: false, enum: Session, description: 'Filter by session' })
  @ApiResponse({ status: 200, description: 'Market results retrieved successfully' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('marketsId') marketsId?: string,
    @Query('date') date?: string,
    @Query('session') session?: Session,
  ) {
    const filters: any = {};
    if (marketsId) filters.marketsId = marketsId;
    if (date) filters.date = date;
    if (session) filters.session = session;

    const result = await this.marketResultService.findAll(filters, page, limit);

    const marketResults = result.data.map((item, index) => {
      const globalIndex = (page - 1) * limit + index + 1;
      return {
        _id: item._id.toString(),
        resultId: globalIndex,
        market: item.marketsId,
        session: item.session,
        resultDate: item.date.toISOString(),
        result: item.closeDigit == null
          ? `${item.openPana}-${item.openDigit}*-***`
          : `${item.openPana}-${item.openDigit}${item.closeDigit}-${item.closePana}`,
        openPana: item.openPana,
        openDigit: item.openDigit,
        closePana: item.closePana,
        closeDigit: item.closeDigit,
        createdBy: item.createdBy,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      };
    });

    return {
      message: 'Market results retrieved successfully',
      data: marketResults,
      pagination: result.pagination,
    };
  }

  @Get('byMarketAndGameType')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'user')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get market results by market ID and game type',
    description: 'Returns formatted market results based on game type. For "pana": returns date, closePana, openPana, closeDigit, openDigit. For "jodi": returns date, closeDigit, openDigit.'
  })
  @ApiQuery({ name: 'marketsId', required: true, description: 'Market ID' })
  @ApiQuery({ name: 'gameType', required: true, enum: ['pana', 'jodi'], description: 'Game type: "pana" or "jodi"' })
  @ApiResponse({ status: 200, description: 'Market results retrieved successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid gameType or missing marketsId' })
  async getByMarketAndGameType(
    @Query('marketsId') marketsId: string,
    @Query('gameType') gameType: string,
  ) {
    if (!marketsId) {
      throw new BadRequestException('marketsId is required');
    }

    const normalizedGameType = gameType.toLowerCase();
    if (!gameType || !['pana', 'jodi'].includes(normalizedGameType)) {
      throw new BadRequestException('gameType must be either "pana" or "jodi"');
    }

    const results = await this.marketResultService.findByMarketAndGameType(
      marketsId,
      normalizedGameType as 'pana' | 'jodi',
    );

    return {
      message: 'Market results retrieved successfully',
      data: results,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a market result by ID' })
  @ApiResponse({ status: 200, description: 'Market result retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Market result not found' })
  async findOne(@Param('id') id: string) {
    const marketResult = await this.marketResultService.findOne(id);
    return {
      message: 'Market result retrieved successfully',
      data: marketResult,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a market result' })
  @ApiResponse({ status: 200, description: 'Market result updated successfully' })
  @ApiResponse({ status: 404, description: 'Market result not found' })
  async update(
    @Param('id') id: string,
    @Body() updateMarketResultDto: UpdateMarketResultDto,
    @GetUser() admin: AdminDocument,
  ) {
    const marketResult = await this.marketResultService.update(
      id,
      updateMarketResultDto,
      admin._id.toString(),
    );
    return {
      message: 'Market result updated successfully',
      data: marketResult,
    };
  }

  @Post(':id/revert')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revert only the Open or only the Close half of a market result' })
  @ApiResponse({ status: 200, description: 'Market result reverted successfully' })
  @ApiResponse({ status: 400, description: 'Nothing to revert for the chosen session, or Close must be reverted before Open' })
  @ApiResponse({ status: 404, description: 'Market result not found' })
  async revert(@Param('id') id: string, @Body() revertDto: RevertMarketResultDto) {
    await this.marketResultService.revertSession(id, revertDto.session);
    return {
      message: `Market result (${revertDto.session}) reverted successfully`,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a market result' })
  @ApiResponse({ status: 200, description: 'Market result deleted successfully' })
  @ApiResponse({ status: 404, description: 'Market result not found' })
  async remove(@Param('id') id: string) {
    await this.marketResultService.remove(id);
    return {
      message: 'Market result deleted successfully',
    };
  }

  @Post('bulk-upload')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'add')
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Bulk upload market results from XLSX file',
    description: 'Upload an XLSX file with columns: Date, openPana, openDigit, closeDigit, closePana. Default values: percentage="no", session="close". Requires marketsId as query parameter.'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'XLSX file with columns: Date, openPana, openDigit, closeDigit, closePana',
        },
      },
    },
  })
  @ApiQuery({ name: 'marketsId', required: true, description: 'Market ID for all results' })
  @ApiResponse({
    status: 200,
    description: 'Market results bulk uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        data: {
          type: 'object',
          properties: {
            success: { type: 'number', description: 'Number of successfully processed rows' },
            failed: { type: 'number', description: 'Number of failed rows' },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  row: { type: 'number' },
                  error: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid file or missing marketsId' })
  async bulkUpload(
    @UploadedFile() file: Express.Multer.File,
    @Query('marketsId') marketsId: string,
    @GetUser() admin: AdminDocument,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!marketsId) {
      throw new BadRequestException('marketsId query parameter is required');
    }

    const result = await this.marketResultService.bulkUploadFromXlsx(
      file.buffer,
      marketsId,
      admin._id.toString(),
    );

    return {
      message: 'Market results bulk uploaded successfully',
      data: {
        ...result,
        total: result.total || 0,
      },
    };
  }

  @Post('bulk-upload-stream')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Market', 'add')
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @Header('Content-Type', 'text/event-stream')
  @Header('Cache-Control', 'no-cache')
  @Header('Connection', 'keep-alive')
  @ApiOperation({
    summary: 'Bulk upload market results from XLSX file with progress streaming (SSE)',
    description: 'Upload an XLSX file with columns: Date, openPana, openDigit, closeDigit, closePana. Streams progress updates via Server-Sent Events. Default values: percentage="no", session="close". Requires marketsId as query parameter.'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'XLSX file with columns: Date, openPana, openDigit, closeDigit, closePana',
        },
      },
    },
  })
  @ApiQuery({ name: 'marketsId', required: true, description: 'Market ID for all results' })
  @ApiResponse({
    status: 200,
    description: 'Market results bulk uploaded successfully with progress streaming',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Invalid file or missing marketsId' })
  async bulkUploadStream(
    @UploadedFile() file: Express.Multer.File,
    @Query('marketsId') marketsId: string,
    @GetUser() admin: AdminDocument,
    @Res() res: Response,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    if (!marketsId) {
      throw new BadRequestException('marketsId query parameter is required');
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering in nginx

    // Send initial connection message
    res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Upload started' })}\n\n`);

    try {
      const result = await this.marketResultService.bulkUploadFromXlsx(
        file.buffer,
        marketsId,
        admin._id.toString(),
        (progress) => {
          // Stream progress update
          res.write(`data: ${JSON.stringify({ type: 'progress', ...progress })}\n\n`);
        },
      );

      // Send final result
      res.write(`data: ${JSON.stringify({
        type: 'complete',
        message: 'Market results bulk uploaded successfully',
        data: result
      })}\n\n`);

      res.end();
    } catch (error: any) {
      // Send error
      res.write(`data: ${JSON.stringify({
        type: 'error',
        message: error.message || 'Upload failed'
      })}\n\n`);
      res.end();
    }
  }
}




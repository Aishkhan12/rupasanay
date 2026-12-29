import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateFaqDto } from './dto/create-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { FaqService } from './faq.service';

@ApiTags('FAQs')
@Controller('faqs')
export class FaqController {
  constructor(private readonly faqService: FaqService) {}

  @Get('mobile')
  @Public()
  @ApiOperation({ summary: 'Get active FAQs for mobile app (Public - No token required)' })
  @ApiResponse({ status: 200, description: 'FAQs retrieved successfully' })
  async getMobileFaqs() {
    // Get only active FAQs for mobile
    const result = await this.faqService.findAll(1, 100, true);

    // Return only necessary fields for mobile app
    const data = result.data.map((item: any) => ({
      _id: item._id,
      question: item.question,
      answer: item.answer,
      createdAt: item.createdAt,
    }));

    return {
      message: 'FAQs retrieved successfully',
      data,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'add')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new FAQ (Admin only)' })
  @ApiResponse({ status: 201, description: 'FAQ created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async create(
    @Body() createFaqDto: CreateFaqDto,
    @GetUser() admin: AdminDocument,
  ) {
    const faq = await this.faqService.create(createFaqDto, admin._id.toString());
    return {
      message: 'FAQ created successfully',
      data: faq,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all FAQs with pagination (Admin only)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean, description: 'Filter by active status' })
  @ApiResponse({ status: 200, description: 'FAQs retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('isActive') isActive?: string,
  ) {
    const isActiveFilter = isActive === undefined ? undefined : isActive === 'true';
    const result = await this.faqService.findAll(page, limit, isActiveFilter);

    return {
      message: 'FAQs retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'view')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get a FAQ by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'FAQ retrieved successfully' })
  @ApiResponse({ status: 404, description: 'FAQ not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async findOne(@Param('id') id: string) {
    const faq = await this.faqService.findOne(id);
    return {
      message: 'FAQ retrieved successfully',
      data: faq,
    };
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'edit')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a FAQ (Admin only)' })
  @ApiResponse({ status: 200, description: 'FAQ updated successfully' })
  @ApiResponse({ status: 404, description: 'FAQ not found' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async update(
    @Param('id') id: string,
    @Body() updateFaqDto: UpdateFaqDto,
    @GetUser() admin: AdminDocument,
  ) {
    const faq = await this.faqService.update(id, updateFaqDto, admin._id.toString());
    return {
      message: 'FAQ updated successfully',
      data: faq,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
  @Roles('admin')
  @RequirePermission('Settings', 'delete')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a FAQ (Admin only)' })
  @ApiResponse({ status: 200, description: 'FAQ deleted successfully' })
  @ApiResponse({ status: 404, description: 'FAQ not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin access required' })
  async remove(@Param('id') id: string) {
    await this.faqService.remove(id);
    return {
      message: 'FAQ deleted successfully',
    };
  }
}


import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateStarlineGameTypeRateDto } from './dto/create-starline-game-type-rate.dto';
import { UpdateStarlineGameTypeRateDto } from './dto/update-starline-game-type-rate.dto';
import { BulkUpdateStarlineGameTypeRatesDto } from './dto/bulk-update-starline-game-type-rates.dto';
import { StarlineGameTypeRateService } from './starline-game-type-rate.service';

@ApiTags('Starline Game Type Rates')
@Controller('starline-game-type-rates')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
@ApiBearerAuth()
export class StarlineGameTypeRateController {
  constructor(
    private readonly starlineGameTypeRateService: StarlineGameTypeRateService,
  ) {}

  @Post()
  @Roles('admin')
  @RequirePermission('Rate Card', 'add')
  @ApiOperation({ summary: 'Create a new starline game type rate (Admin only)' })
  @ApiResponse({ status: 201, description: 'Starline game type rate successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createStarlineGameTypeRateDto: CreateStarlineGameTypeRateDto,
    @GetUser() admin: AdminDocument,
  ) {
    const starlineGameTypeRate =
      await this.starlineGameTypeRateService.create(
        createStarlineGameTypeRateDto,
        admin._id.toString(),
      );
    return {
      message: 'Starline game type rate created successfully',
      data: starlineGameTypeRate,
    };
  }

  @Get()
  @Roles('admin')
  @RequirePermission('Rate Card', 'view')
  @ApiOperation({ summary: 'Get all starline game type rates (Admin only)' })
  @ApiResponse({ status: 200, description: 'Starline game type rates retrieved successfully' })
  async findAll() {
    const starlineGameTypeRates =
      await this.starlineGameTypeRateService.findAll();
    return {
      message: 'Starline game type rates retrieved successfully',
      data: starlineGameTypeRates,
    };
  }

  @Get('mobile')
  @Public()
  @ApiOperation({ summary: 'Get all starline game type rates for mobile app (Public)' })
  @ApiResponse({ status: 200, description: 'Starline game type rates retrieved successfully' })
  async findAllForMobile() {
    const starlineGameTypeRates =
      await this.starlineGameTypeRateService.findAll();
    return {
      message: 'Starline game type rates retrieved successfully',
      data: starlineGameTypeRates,
    };
  }

  @Get(':id')
  @Roles('admin')
  @RequirePermission('Rate Card', 'view')
  @ApiOperation({ summary: 'Get a starline game type rate by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Starline game type rate retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Starline game type rate not found' })
  async findOne(@Param('id') id: string) {
    const starlineGameTypeRate =
      await this.starlineGameTypeRateService.findOne(id);
    return {
      message: 'Starline game type rate retrieved successfully',
      data: starlineGameTypeRate,
    };
  }

  @Patch(':id')
  @Roles('admin')
  @RequirePermission('Rate Card', 'edit')
  @ApiOperation({ summary: 'Update a starline game type rate (Admin only)' })
  @ApiResponse({ status: 200, description: 'Starline game type rate updated successfully' })
  @ApiResponse({ status: 404, description: 'Starline game type rate not found' })
  async update(
    @Param('id') id: string,
    @Body() updateStarlineGameTypeRateDto: UpdateStarlineGameTypeRateDto,
    @GetUser() admin: AdminDocument,
  ) {
    const starlineGameTypeRate =
      await this.starlineGameTypeRateService.update(
        id,
        updateStarlineGameTypeRateDto,
        admin._id.toString(),
      );
    return {
      message: 'Starline game type rate updated successfully',
      data: starlineGameTypeRate,
    };
  }

  @Post('bulk-update')
  @Roles('admin')
  @RequirePermission('Rate Card', 'edit')
  @ApiOperation({ summary: 'Bulk update multiple starline game type rates (Admin only)' })
  @ApiResponse({ status: 200, description: 'Starline game type rates updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async bulkUpdate(
    @Body() bulkUpdateDto: BulkUpdateStarlineGameTypeRatesDto,
    @GetUser() admin: AdminDocument,
  ) {
    const updatedRates = await this.starlineGameTypeRateService.bulkUpdate(
      bulkUpdateDto,
      admin._id.toString(),
    );
    return {
      message: `${updatedRates.length} starline game type rate(s) updated successfully`,
      data: updatedRates,
    };
  }

  @Delete(':id')
  @Roles('admin')
  @RequirePermission('Rate Card', 'delete')
  @ApiOperation({ summary: 'Delete a starline game type rate (Admin only)' })
  @ApiResponse({ status: 200, description: 'Starline game type rate deleted successfully' })
  @ApiResponse({ status: 404, description: 'Starline game type rate not found' })
  async remove(@Param('id') id: string) {
    await this.starlineGameTypeRateService.remove(id);
    return {
      message: 'Starline game type rate deleted successfully',
    };
  }
}

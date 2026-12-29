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
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminDocument } from '../admin/admin.schema';
import { GetUser } from '../common/decorators/get-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { RequirePermission } from '../common/decorators/require-permission.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionGuard } from '../common/guards/permission.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateGameTypeRateDto } from './dto/create-game-type-rate.dto';
import { UpdateGameTypeRateDto } from './dto/update-game-type-rate.dto';
import { BulkUpdateGameTypeRatesDto } from './dto/bulk-update-game-type-rates.dto';
import { GameTypeRateService } from './game-type-rate.service';

@ApiTags('Game Type Rates')
@Controller('game-type-rates')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionGuard)
@ApiBearerAuth()
export class GameTypeRateController {
  constructor(private readonly gameTypeRateService: GameTypeRateService) {}

  @Post()
  @Roles('admin')
  @RequirePermission('Rate Card', 'add')
  @ApiOperation({ summary: 'Create a new game type rate (Admin only)' })
  @ApiResponse({ status: 201, description: 'Game type rate successfully created' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async create(
    @Body() createGameTypeRateDto: CreateGameTypeRateDto,
    @GetUser() admin: AdminDocument,
  ) {
    const gameTypeRate = await this.gameTypeRateService.create(
      createGameTypeRateDto,
      admin._id.toString(),
    );
    return {
      message: 'Game type rate created successfully',
      data: gameTypeRate,
    };
  }

  @Get()
  @Roles('admin')
  @RequirePermission('Rate Card', 'view')
  @ApiOperation({ summary: 'Get all game type rates (Admin only)' })
  @ApiResponse({ status: 200, description: 'Game type rates retrieved successfully' })
  async findAll() {
    const gameTypeRates = await this.gameTypeRateService.findAll();
    return {
      message: 'Game type rates retrieved successfully',
      data: gameTypeRates,
    };
  }

  @Get('mobile')
  @Public()
  @ApiOperation({ summary: 'Get all game type rates for mobile app (Public)' })
  @ApiResponse({ status: 200, description: 'Game type rates retrieved successfully' })
  async findAllForMobile() {
    const gameTypeRates = await this.gameTypeRateService.findAll();
    return {
      message: 'Game type rates retrieved successfully',
      data: gameTypeRates,
    };
  }

  @Get(':id')
  @Roles('admin')
  @RequirePermission('Rate Card', 'view')
  @ApiOperation({ summary: 'Get a game type rate by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Game type rate retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Game type rate not found' })
  async findOne(@Param('id') id: string) {
    const gameTypeRate = await this.gameTypeRateService.findOne(id);
    return {
      message: 'Game type rate retrieved successfully',
      data: gameTypeRate,
    };
  }

  @Patch(':id')
  @Roles('admin')
  @RequirePermission('Rate Card', 'edit')
  @ApiOperation({ summary: 'Update a game type rate (Admin only)' })
  @ApiResponse({ status: 200, description: 'Game type rate updated successfully' })
  @ApiResponse({ status: 404, description: 'Game type rate not found' })
  async update(
    @Param('id') id: string,
    @Body() updateGameTypeRateDto: UpdateGameTypeRateDto,
    @GetUser() admin: AdminDocument,
  ) {
    const gameTypeRate = await this.gameTypeRateService.update(
      id,
      updateGameTypeRateDto,
      admin._id.toString(),
    );
    return {
      message: 'Game type rate updated successfully',
      data: gameTypeRate,
    };
  }

  @Post('bulk-update')
  @Roles('admin')
  @RequirePermission('Rate Card', 'edit')
  @ApiOperation({ summary: 'Bulk update multiple game type rates (Admin only)' })
  @ApiResponse({ status: 200, description: 'Game type rates updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async bulkUpdate(
    @Body() bulkUpdateDto: BulkUpdateGameTypeRatesDto,
    @GetUser() admin: AdminDocument,
  ) {
    const updatedRates = await this.gameTypeRateService.bulkUpdate(
      bulkUpdateDto,
      admin._id.toString(),
    );
    return {
      message: `${updatedRates.length} game type rate(s) updated successfully`,
      data: updatedRates,
    };
  }

  @Delete(':id')
  @Roles('admin')
  @RequirePermission('Rate Card', 'delete')
  @ApiOperation({ summary: 'Delete a game type rate (Admin only)' })
  @ApiResponse({ status: 200, description: 'Game type rate deleted successfully' })
  @ApiResponse({ status: 404, description: 'Game type rate not found' })
  async remove(@Param('id') id: string) {
    await this.gameTypeRateService.remove(id);
    return {
      message: 'Game type rate deleted successfully',
    };
  }
}


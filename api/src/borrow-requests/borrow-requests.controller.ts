import {
  Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BorrowRequestsController {
  constructor(private service: BorrowRequestsService) {}

  @Post()
  create(@Req() req:{user: {id: number}}, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get('mine')
  mine(@Req() req:{user: {id: number}}) {
    return this.service.findMine(req.user.id);
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  @Roles('LIBRARIAN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowStatusDto,
  ) {
    return this.service.updateStatus(id, dto.status);
  }
}
import {
  Body, Controller, Get, Param, ParseIntPipe, Patch, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service';
import { UpdateBorrowStatusDto } from '../borrow-requests/dto/update-borrow-status.dto';
import { BookingsService } from '../bookings/bookings.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LIBRARIAN')
export class AdminController {
  constructor(
    private borrows: BorrowRequestsService,
    private bookings: BookingsService,
  ) {}

  @Get('borrow-requests')
  listBorrowRequests() {
    return this.borrows.findAll();
  }

  @Patch('borrow-requests/:id')
  updateBorrowRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowStatusDto,
  ) {
    return this.borrows.updateStatus(id, dto.status);
  }

  @Get('bookings')
  listBookings() {
    return this.bookings.findAll();
  }
}
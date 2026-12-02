import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('End time must be after start time');
    }
    const today = new Date().toISOString().slice(0, 10);
    if (dto.date < today) {
      throw new BadRequestException('Date cannot be in the past');
    }

    return this.prisma.$transaction(async (tx) => {
      // Lock the space row so concurrent bookings for it run one at a time
      const rows = await tx.$queryRaw<{ id: number }[]>`
        SELECT id FROM "Space" WHERE id = ${dto.spaceId} FOR UPDATE`;
      if (rows.length === 0) throw new NotFoundException('Space not found');

      // Overlap: existing starts before new ends AND existing ends after new starts
      const conflict = await tx.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          date: dto.date,
          status: 'CONFIRMED',
          startTime: { lt: dto.endTime },
          endTime: { gt: dto.startTime },
        },
      });
      if (conflict) {
        throw new ConflictException('This space is already booked for that time');
      }

      return tx.booking.create({ data: { userId, ...dto } });
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
      include: { space: true },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

// Allowed status transitions
const ALLOWED: Record<BorrowStatus, BorrowStatus[]> = {
  REQUESTED: ['APPROVED', 'CANCELLED'],
  APPROVED: ['BORROWED', 'CANCELLED'],
  BORROWED: ['RETURNED', 'OVERDUE'],
  OVERDUE: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
};

const ACTIVE: BorrowStatus[] = ['REQUESTED', 'APPROVED', 'BORROWED', 'OVERDUE'];
const LOAN_DAYS = 14;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });
    if (!book) throw new NotFoundException('Book not found');

    const active = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId: book.id, status: { in: ACTIVE } },
    });
    if (active) {
      throw new ConflictException('You already have an active request for this book');
    }

    // Snapshot title and author from the database, not from the client
    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestDate: 'desc' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
  }

  updateStatus(id: number, status: BorrowStatus) {
    return this.prisma.$transaction(async (tx) => {
      const req = await tx.borrowRequest.findUnique({ where: { id } });
      if (!req) throw new NotFoundException('Borrow request not found');

      if (!ALLOWED[req.status].includes(status)) {
        throw new BadRequestException(
          `Cannot move from ${req.status} to ${status}`,
        );
      }

      const data: Prisma.BorrowRequestUpdateInput = { status };

      if (status === 'APPROVED') {
        if (!req.bookId) throw new BadRequestException('Book no longer exists');
        const { count } = await tx.book.updateMany({
          where: { id: req.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (count === 0) throw new ConflictException('No copies available');
        data.dueDate = new Date(Date.now() + LOAN_DAYS * 24 * 60 * 60 * 1000);
      }

      if (status === 'RETURNED') {
        const returnDate = new Date();
        data.returnDate = returnDate;
        data.fineAmount = req.dueDate ? calculateFine(req.dueDate, returnDate) : 0;
      }

      // Claim the status transition atomically so two concurrent calls can't both succeed
      const claimed = await tx.borrowRequest.updateMany({
        where: { id, status: req.status },
        data,
      });
      if (claimed.count === 0) {
        throw new ConflictException('Borrow request status was already updated');
      }

      const releasesCopy =
        status === 'RETURNED' ||
        (status === 'CANCELLED' && req.status === 'APPROVED');
      if (releasesCopy && req.bookId) {
        await tx.book.update({
          where: { id: req.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.findUnique({ where: { id } });
    });
  }
}
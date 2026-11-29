import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { PrismaService } from '../prisma/prisma.service';
import { handlePrismaError } from '../prisma/prisma-error.helper';
import { ListBooksDto } from './dto/list-books.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureGenreExists(genreId: number) {
    const genre = await this.prisma.genre.findUnique({ where: { id: genreId } });
    if (!genre) {
      throw new NotFoundException(`Genre ${genreId} does not exist`);
    }
  }

  async create(dto: CreateBookDto) {
    await this.ensureGenreExists(dto.genreId);

    const total = dto.totalCopies ?? 1;
    return this.prisma.book.create({
      data: {
        ...dto,
        totalCopies: total,
        availableCopies: total,
      },
      include: { genre: true },
    }).catch((error) => handlePrismaError(error, 'Book'));
  }

  async findAll(query: ListBooksDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {};

    if (query.genreId !== undefined) {
      where.genreId = query.genreId;
    }

    if (query.search?.trim()) {
      const term = query.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { author: { contains: term, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: { genre: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return { data, total, page, limit };
  }


  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    const existingBook = await this.findOne(id);

    if (dto.genreId !== undefined) {
      await this.ensureGenreExists(dto.genreId);
    }

    let nextAvailable = existingBook.availableCopies;

    if (dto.totalCopies !== undefined) {
      const delta = dto.totalCopies - existingBook.totalCopies;
      nextAvailable = existingBook.availableCopies + delta;

      if (nextAvailable < 0) {
        const checkedOut = existingBook.totalCopies - existingBook.availableCopies;
        throw new BadRequestException(
          `Cannot reduce totalCopies to ${dto.totalCopies}: ${checkedOut} copies are currently checked out`,
        );
      }
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          ...dto,
          ...(dto.totalCopies !== undefined && { availableCopies: nextAvailable }),
        },
        include: { genre: true },
      });
    } catch (error) {
      handlePrismaError(error, 'Book');
    }
  }
  


  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
}
}

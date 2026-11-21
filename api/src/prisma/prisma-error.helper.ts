import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

export function handlePrismaError(error: unknown, resourceName = 'Record'): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002: Unique constraint failed (e.g., duplicate ISBN or Genre name/slug)
    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[])?.join(', ') || 'field';
      throw new ConflictException(`${resourceName} with this ${target} already exists`);
    }

    // P2003: Foreign key constraint failed
    if (error.code === 'P2003') {
      throw new NotFoundException(`Related record for ${resourceName} not found`);
    }
  }
  throw error;
}

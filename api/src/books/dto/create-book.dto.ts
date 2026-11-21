import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, IsInt, IsOptional, Min, MaxLength } from 'class-validator';

export class CreateBookDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  author: string;

  @IsString()
  @IsNotEmpty()
  isbn: string;
  
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  totalCopies?: number;

// including this blocks brings about a real bug. Rule: a client should never set a value the server can derive. Deleting it from the DTO and setting it in the service layer...
// The service layer will set availableCopies to totalCopies when creating a new book.
//   @IsInt()
//   @Min(1)
//   @IsOptional()
//   availableCopies?: number;

  @IsInt()
  @Min(1)
  @MaxLength(20)
  genreId: number;
}

import { IsInt, Matches, Min } from 'class-validator';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @Matches(HHMM, { message: 'startTime must be HH:MM' })
  startTime: string;

  @Matches(HHMM, { message: 'endTime must be HH:MM' })
  endTime: string;
}
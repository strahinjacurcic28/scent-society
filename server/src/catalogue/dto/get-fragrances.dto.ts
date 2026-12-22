
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GetFragrancesDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @IsUUID()
  brandId?: string;

  @IsOptional()
  @IsIn(['EDT', 'EDP', 'PARFUM', 'EXTRAIT', 'COLOGNE', 'OTHER'])
  concentration?: string;

  @IsOptional()
  @IsIn(['MEN', 'WOMEN', 'UNISEX'])
  gender?: string;

  @IsOptional()
  @IsUUID()
  noteId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;

  @IsOptional()
  @IsIn(['name', 'newest', 'releaseYear'])
  sortBy: string = 'name';
}

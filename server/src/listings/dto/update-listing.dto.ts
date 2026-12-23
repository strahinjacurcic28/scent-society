
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { BottleCondition } from '../../generated/prisma/enums';
import { CreateDecantVariantDto } from './create-listing.dto';

export class UpdateListingDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  bottleSizeMl?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  remainingPercentage?: number;

  @IsOptional()
  @IsEnum(BottleCondition)
  condition?: BottleCondition;

  @IsOptional()
  @IsBoolean()
  includesBox?: boolean;

  @IsOptional()
  @IsString()
  batchCode?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  priceRsd?: number;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateDecantVariantDto)
  decantVariants?: CreateDecantVariantDto[];
}

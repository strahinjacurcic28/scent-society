
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

import {
  ListingType,
  BottleCondition,
  AtomizerType,
} from '../../generated/prisma/enums';

export class CreateDecantVariantDto {
  @IsInt()
  @Min(1)
  volumeMl: number;

  @IsInt()
  @Min(1)
  priceRsd: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @IsOptional()
  @IsEnum(AtomizerType)
  atomizerType?: AtomizerType;
}

export class CreateListingDto {
  @IsUUID()
  fragranceId: string;

  @IsEnum(ListingType)
  type: ListingType;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  // Full bottle fields

  @ValidateIf((o) => o.type === ListingType.FULL_BOTTLE)
  @IsInt()
  @Min(1)
  bottleSizeMl?: number;

  @ValidateIf((o) => o.type === ListingType.FULL_BOTTLE)
  @IsInt()
  @Min(1)
  @Max(100)
  remainingPercentage?: number;

  @ValidateIf((o) => o.type === ListingType.FULL_BOTTLE)
  @IsEnum(BottleCondition)
  condition?: BottleCondition;

  @IsOptional()
  @IsBoolean()
  includesBox?: boolean;

  @IsOptional()
  @IsString()
  batchCode?: string;

  @ValidateIf((o) => o.type === ListingType.FULL_BOTTLE)
  @IsInt()
  @Min(1)
  priceRsd?: number;

  // Decant fields

  @ValidateIf((o) => o.type === ListingType.DECANT)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateDecantVariantDto)
  decantVariants?: CreateDecantVariantDto[];
}

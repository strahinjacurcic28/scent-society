import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { ReportReason } from '../enums/report-reason.enum';

export class CreateReportDto {
  @ValidateIf((o) => o.listingId !== undefined)
  @IsUUID()
  listingId?: string;

  @ValidateIf((o) => o.reportedUserId !== undefined)
  @IsUUID()
  reportedUserId?: string;

  @ValidateIf((o) => o.messageId !== undefined)
  @IsUUID()
  messageId?: string;

  @IsEnum(ReportReason)
  reason: ReportReason;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;
}
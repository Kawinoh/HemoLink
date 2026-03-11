import { AlertPriority, AlertStatus, BloodGroup } from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional, IsString } from "class-validator";

export class UpdateAlertDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @IsOptional()
  @IsEnum(AlertPriority)
  priority?: AlertPriority;

  @IsOptional()
  @IsEnum(AlertStatus)
  status?: AlertStatus;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

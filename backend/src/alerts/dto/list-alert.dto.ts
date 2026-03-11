import { AlertPriority, AlertStatus, BloodGroup } from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional } from "class-validator";

export class ListAlertDto {
  @IsOptional()
  @IsEnum(AlertStatus)
  status?: AlertStatus;

  @IsOptional()
  @IsEnum(AlertPriority)
  priority?: AlertPriority;

  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

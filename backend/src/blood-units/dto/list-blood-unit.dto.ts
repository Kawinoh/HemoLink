import {
  BloodGroup,
  BloodUnitStatus,
  RhFactor,
} from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional } from "class-validator";

export class ListBloodUnitDto {
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @IsOptional()
  @IsEnum(RhFactor)
  rhFactor?: RhFactor;

  @IsOptional()
  @IsEnum(BloodUnitStatus)
  status?: BloodUnitStatus;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

import { BloodGroup, RhFactor } from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional } from "class-validator";

export class AvailabilityQueryDto {
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @IsOptional()
  @IsEnum(RhFactor)
  rhFactor?: RhFactor;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

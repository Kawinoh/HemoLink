import {
  BloodGroup,
  EligibilityStatus,
  RhFactor,
} from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional } from "class-validator";

export class SearchDonorDto {
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @IsOptional()
  @IsEnum(RhFactor)
  rhFactor?: RhFactor;

  @IsOptional()
  @IsEnum(EligibilityStatus)
  eligibilityStatus?: EligibilityStatus;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

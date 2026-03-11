import {
  BloodGroup,
  EligibilityStatus,
  RhFactor,
} from "../../common/enums/domain.enums";
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
} from "class-validator";

export class CreateDonorDto {
  @IsInt()
  userId!: number;

  @IsEnum(BloodGroup)
  bloodGroup!: BloodGroup;

  @IsEnum(RhFactor)
  rhFactor!: RhFactor;

  @IsDateString()
  dateOfBirth!: string;

  @IsString()
  gender!: string;

  @IsString()
  address!: string;

  @IsString()
  healthStatus!: string;

  @IsOptional()
  @IsEnum(EligibilityStatus)
  eligibilityStatus?: EligibilityStatus;

  @IsOptional()
  @IsDateString()
  lastDonationDate?: string;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

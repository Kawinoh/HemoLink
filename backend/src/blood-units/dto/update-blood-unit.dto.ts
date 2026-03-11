import {
  BloodGroup,
  BloodUnitStatus,
  ComponentType,
  RhFactor,
} from "../../common/enums/domain.enums";
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  Min,
} from "class-validator";

export class UpdateBloodUnitDto {
  @IsOptional()
  @IsEnum(BloodGroup)
  bloodGroup?: BloodGroup;

  @IsOptional()
  @IsEnum(RhFactor)
  rhFactor?: RhFactor;

  @IsOptional()
  @IsEnum(ComponentType)
  componentType?: ComponentType;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsDateString()
  collectionDate?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsInt()
  locationId?: number;

  @IsOptional()
  @IsEnum(BloodUnitStatus)
  status?: BloodUnitStatus;
}

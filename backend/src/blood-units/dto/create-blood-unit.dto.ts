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

export class CreateBloodUnitDto {
  @IsInt()
  donorId!: number;

  @IsEnum(BloodGroup)
  bloodGroup!: BloodGroup;

  @IsEnum(RhFactor)
  rhFactor!: RhFactor;

  @IsOptional()
  @IsEnum(ComponentType)
  componentType?: ComponentType;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsDateString()
  collectionDate!: string;

  @IsDateString()
  expiryDate!: string;

  @IsInt()
  locationId!: number;

  @IsOptional()
  @IsEnum(BloodUnitStatus)
  status?: BloodUnitStatus;
}

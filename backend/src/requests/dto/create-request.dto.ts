import {
  BloodGroup,
  RequestPriority,
  RhFactor,
} from "../../common/enums/domain.enums";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

export class CreateRequestDto {
  @IsOptional()
  @IsInt()
  hospitalId?: number;

  @IsEnum(BloodGroup)
  bloodGroup!: BloodGroup;

  @IsEnum(RhFactor)
  rhFactor!: RhFactor;

  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsEnum(RequestPriority)
  priority?: RequestPriority;

  @IsOptional()
  @IsBoolean()
  emergency?: boolean;

  @IsInt()
  locationId!: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

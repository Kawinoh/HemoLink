import { EntityStatus } from "../../common/enums/domain.enums";
import { IsEnum, IsOptional, IsString } from "class-validator";

export class UpdateLocationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  contactInfo?: string;

  @IsOptional()
  @IsEnum(EntityStatus)
  status?: EntityStatus;
}

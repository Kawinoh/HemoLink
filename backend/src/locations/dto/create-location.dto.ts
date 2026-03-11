import { EntityStatus } from "../../common/enums/domain.enums";
import { IsEnum, IsOptional, IsString } from "class-validator";

export class CreateLocationDto {
  @IsString()
  name!: string;

  @IsString()
  address!: string;

  @IsOptional()
  @IsString()
  contactInfo?: string;

  @IsOptional()
  @IsEnum(EntityStatus)
  status?: EntityStatus;
}

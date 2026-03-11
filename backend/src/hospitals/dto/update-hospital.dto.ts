import { EntityStatus } from "../../common/enums/domain.enums";
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
} from "class-validator";

export class UpdateHospitalDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsInt()
  locationId?: number;

  @IsOptional()
  @IsEnum(EntityStatus)
  status?: EntityStatus;
}

import { EntityStatus } from "../../common/enums/domain.enums";
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
} from "class-validator";

export class CreateHospitalDto {
  @IsInt()
  userId!: number;

  @IsString()
  name!: string;

  @IsEmail()
  email!: string;

  @IsString()
  phone!: string;

  @IsString()
  address!: string;

  @IsInt()
  locationId!: number;

  @IsOptional()
  @IsEnum(EntityStatus)
  status?: EntityStatus;
}

import { EntityStatus } from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional, IsString } from "class-validator";

export class SearchHospitalDto {
  @IsOptional()
  @IsInt()
  locationId?: number;

  @IsOptional()
  @IsEnum(EntityStatus)
  status?: EntityStatus;

  @IsOptional()
  @IsString()
  name?: string;
}

import {
  RequestPriority,
  RequestStatus,
} from "../../common/enums/domain.enums";
import { IsEnum, IsInt, IsOptional } from "class-validator";

export class ListRequestDto {
  @IsOptional()
  @IsEnum(RequestStatus)
  status?: RequestStatus;

  @IsOptional()
  @IsEnum(RequestPriority)
  priority?: RequestPriority;

  @IsOptional()
  @IsInt()
  hospitalId?: number;

  @IsOptional()
  @IsInt()
  locationId?: number;
}

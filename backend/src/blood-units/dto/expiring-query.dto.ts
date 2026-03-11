import { IsInt, IsOptional, Max, Min } from "class-validator";

export class ExpiringQueryDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  days?: number;
}

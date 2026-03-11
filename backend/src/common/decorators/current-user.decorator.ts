import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Role } from "../enums/domain.enums";

export interface JwtUserPayload {
  sub: number;
  email: string;
  role: Role;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtUserPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as JwtUserPayload;
  },
);

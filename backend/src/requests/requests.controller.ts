import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { CurrentUser, JwtUserPayload } from "../common/decorators/current-user.decorator";
import { Roles } from "../common/decorators/roles.decorator";
import { Role } from "../common/enums/role.enum";
import { CreateRequestDto } from "./dto/create-request.dto";
import { ListRequestDto } from "./dto/list-request.dto";
import { RejectRequestDto } from "./dto/reject-request.dto";
import { RequestsService } from "./requests.service";

@Controller("requests")
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Roles(Role.ADMIN, Role.HOSPITAL)
  @Get()
  list(@CurrentUser() user: JwtUserPayload, @Query() filters: ListRequestDto) {
    return this.requestsService.list(
      {
        sub: user.sub,
        role: user.role,
      },
      filters,
    );
  }

  @Roles(Role.ADMIN, Role.HOSPITAL)
  @Post()
  create(@Body() dto: CreateRequestDto, @CurrentUser() user: JwtUserPayload) {
    return this.requestsService.create(dto, {
      sub: user.sub,
      role: user.role,
    });
  }

  @Roles(Role.ADMIN)
  @Patch(":id/approve")
  approve(@Param("id", ParseIntPipe) id: number, @CurrentUser() user: JwtUserPayload) {
    return this.requestsService.approve(id, {
      sub: user.sub,
      role: user.role,
    });
  }

  @Roles(Role.ADMIN)
  @Patch(":id/reject")
  reject(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: RejectRequestDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.requestsService.reject(id, dto, {
      sub: user.sub,
      role: user.role,
    });
  }

  @Roles(Role.ADMIN)
  @Patch(":id/fulfill")
  fulfill(@Param("id", ParseIntPipe) id: number, @CurrentUser() user: JwtUserPayload) {
    return this.requestsService.fulfill(id, {
      sub: user.sub,
      role: user.role,
    });
  }
}

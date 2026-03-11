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
import { AlertsService } from "./alerts.service";
import { CreateAlertDto } from "./dto/create-alert.dto";
import { ListAlertDto } from "./dto/list-alert.dto";
import { UpdateAlertDto } from "./dto/update-alert.dto";

@Controller("alerts")
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Roles(Role.ADMIN, Role.HOSPITAL, Role.DONOR)
  @Get()
  findAll(@Query() filters: ListAlertDto) {
    return this.alertsService.findAll(filters);
  }

  @Roles(Role.ADMIN, Role.HOSPITAL, Role.DONOR)
  @Get("active")
  active() {
    return this.alertsService.active();
  }

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreateAlertDto, @CurrentUser() user: JwtUserPayload) {
    return this.alertsService.create(dto, user.sub);
  }

  @Roles(Role.ADMIN)
  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateAlertDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.alertsService.update(id, dto, user.sub);
  }
}

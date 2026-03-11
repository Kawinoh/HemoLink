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
import { BloodUnitsService } from "./blood-units.service";
import { AvailabilityQueryDto } from "./dto/availability-query.dto";
import { CreateBloodUnitDto } from "./dto/create-blood-unit.dto";
import { ExpiringQueryDto } from "./dto/expiring-query.dto";
import { ListBloodUnitDto } from "./dto/list-blood-unit.dto";
import { UpdateBloodUnitDto } from "./dto/update-blood-unit.dto";

@Controller("blood-units")
export class BloodUnitsController {
  constructor(private readonly bloodUnitsService: BloodUnitsService) {}

  @Roles(Role.ADMIN, Role.HOSPITAL)
  @Get()
  findAll(@Query() query: ListBloodUnitDto) {
    return this.bloodUnitsService.findAll(query);
  }

  @Roles(Role.ADMIN, Role.HOSPITAL)
  @Get("availability")
  availability(@Query() query: AvailabilityQueryDto) {
    return this.bloodUnitsService.availability(query);
  }

  @Roles(Role.ADMIN)
  @Get("expiring-soon")
  expiringSoon(@Query() query: ExpiringQueryDto) {
    return this.bloodUnitsService.expiringSoon(query);
  }

  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreateBloodUnitDto, @CurrentUser() user: JwtUserPayload) {
    return this.bloodUnitsService.create(dto, user.sub);
  }

  @Roles(Role.ADMIN)
  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateBloodUnitDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.bloodUnitsService.update(id, dto, user.sub);
  }
}

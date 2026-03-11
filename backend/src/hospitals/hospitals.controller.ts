import {
  Body,
  Controller,
  ForbiddenException,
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
import { CreateHospitalDto } from "./dto/create-hospital.dto";
import { SearchHospitalDto } from "./dto/search-hospital.dto";
import { UpdateHospitalDto } from "./dto/update-hospital.dto";
import { HospitalsService } from "./hospitals.service";

@Controller("hospitals")
export class HospitalsController {
  constructor(private readonly hospitalsService: HospitalsService) {}

  @Roles(Role.ADMIN)
  @Get()
  findAll(@Query() query: SearchHospitalDto) {
    return this.hospitalsService.findAll(query);
  }

  @Roles(Role.HOSPITAL)
  @Get("me/profile")
  getMyProfile(@CurrentUser() user: JwtUserPayload) {
    return this.hospitalsService.findByUserId(user.sub);
  }

  @Roles(Role.HOSPITAL)
  @Patch("me/profile")
  updateMyProfile(
    @Body() dto: UpdateHospitalDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.hospitalsService.updateByUserId(user.sub, dto, user.sub);
  }

  @Roles(Role.HOSPITAL)
  @Get("me/requests")
  getMyRequests(@CurrentUser() user: JwtUserPayload) {
    return this.hospitalsService.requestHistory(user.sub);
  }

  @Roles(Role.ADMIN)
  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.hospitalsService.findOne(id);
  }

  @Roles(Role.ADMIN, Role.HOSPITAL)
  @Post()
  create(@Body() dto: CreateHospitalDto, @CurrentUser() user: JwtUserPayload) {
    if (user.role === Role.HOSPITAL && dto.userId !== user.sub) {
      throw new ForbiddenException("You can only create your own hospital profile.");
    }

    return this.hospitalsService.create(dto, user.sub);
  }

  @Roles(Role.ADMIN)
  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateHospitalDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.hospitalsService.update(id, dto, user.sub);
  }
}

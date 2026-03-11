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
import { CreateDonorDto } from "./dto/create-donor.dto";
import { SearchDonorDto } from "./dto/search-donor.dto";
import { UpdateDonorDto } from "./dto/update-donor.dto";
import { DonorsService } from "./donors.service";

@Controller("donors")
export class DonorsController {
  constructor(private readonly donorsService: DonorsService) {}

  @Roles(Role.ADMIN, Role.HOSPITAL)
  @Get()
  findAll(@Query() query: SearchDonorDto) {
    return this.donorsService.findAll(query);
  }

  @Roles(Role.DONOR)
  @Get("me/profile")
  getMyProfile(@CurrentUser() user: JwtUserPayload) {
    return this.donorsService.findByUserId(user.sub);
  }

  @Roles(Role.DONOR)
  @Patch("me/profile")
  updateMyProfile(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: UpdateDonorDto,
  ) {
    return this.donorsService.updateSelf(user.sub, dto, user.sub);
  }

  @Roles(Role.DONOR)
  @Get("me/history")
  async getMyHistory(@CurrentUser() user: JwtUserPayload) {
    const donor = await this.donorsService.findByUserId(user.sub);
    return this.donorsService.history(donor.id);
  }

  @Roles(Role.ADMIN)
  @Get(":id")
  findById(@Param("id", ParseIntPipe) id: number) {
    return this.donorsService.findById(id);
  }

  @Roles(Role.ADMIN, Role.DONOR)
  @Post()
  create(@Body() dto: CreateDonorDto, @CurrentUser() user: JwtUserPayload) {
    if (user.role === Role.DONOR && dto.userId !== user.sub) {
      throw new ForbiddenException("You can only create your own donor profile.");
    }

    return this.donorsService.create(dto, user.sub);
  }

  @Roles(Role.ADMIN)
  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateDonorDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.donorsService.update(id, dto, user.sub);
  }

  @Roles(Role.ADMIN)
  @Get(":id/history")
  history(@Param("id", ParseIntPipe) id: number) {
    return this.donorsService.history(id);
  }
}

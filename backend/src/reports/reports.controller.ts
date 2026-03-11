import { Controller, Get, ParseIntPipe, Query } from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { Role } from "../common/enums/role.enum";
import { ReportsService } from "./reports.service";

@Controller("reports")
@Roles(Role.ADMIN)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get("stock-summary")
  stockSummary() {
    return this.reportsService.stockSummary();
  }

  @Get("donation-summary")
  donationSummary(@Query("days", new ParseIntPipe({ optional: true })) days?: number) {
    return this.reportsService.donationSummary(days ?? 90);
  }

  @Get("request-summary")
  requestSummary() {
    return this.reportsService.requestSummary();
  }

  @Get("expiry-summary")
  expirySummary(@Query("days", new ParseIntPipe({ optional: true })) days?: number) {
    return this.reportsService.expirySummary(days ?? 14);
  }
}

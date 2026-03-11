import { Controller, Get, ParseIntPipe, Query } from "@nestjs/common";
import { Roles } from "../common/decorators/roles.decorator";
import { Role } from "../common/enums/role.enum";
import { AuditLogsService } from "./audit-logs.service";

@Controller("audit-logs")
@Roles(Role.ADMIN)
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  list(@Query("limit", new ParseIntPipe({ optional: true })) limit?: number) {
    return this.auditLogsService.list(limit ?? 100);
  }
}

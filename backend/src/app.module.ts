import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { AlertsModule } from "./alerts/alerts.module";
import { AuditLogsModule } from "./audit-logs/audit-logs.module";
import { AuthModule } from "./auth/auth.module";
import { BloodUnitsModule } from "./blood-units/blood-units.module";
import { DonorsModule } from "./donors/donors.module";
import { HospitalsModule } from "./hospitals/hospitals.module";
import { LocationsModule } from "./locations/locations.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ReportsModule } from "./reports/reports.module";
import { RequestsModule } from "./requests/requests.module";
import { SocketsModule } from "./sockets/sockets.module";
import { UsersModule } from "./users/users.module";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";
import { RolesGuard } from "./common/guards/roles.guard";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SocketsModule,
    AuthModule,
    UsersModule,
    DonorsModule,
    HospitalsModule,
    LocationsModule,
    BloodUnitsModule,
    RequestsModule,
    AlertsModule,
    ReportsModule,
    AuditLogsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}

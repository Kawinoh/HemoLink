import { Module } from "@nestjs/common";
import { SocketsModule } from "../sockets/sockets.module";
import { BloodUnitsController } from "./blood-units.controller";
import { BloodUnitsService } from "./blood-units.service";

@Module({
  imports: [SocketsModule],
  controllers: [BloodUnitsController],
  providers: [BloodUnitsService],
  exports: [BloodUnitsService],
})
export class BloodUnitsModule {}

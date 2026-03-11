import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: {
    origin: "*",
  },
})
export class AlertsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    client.emit("system.connected", {
      message: "Connected to HemoLink realtime gateway.",
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(_client: Socket) {}

  emitAlertCreated(payload: unknown) {
    this.server.emit("alert.created", payload);
  }

  emitStockUpdated(payload: unknown) {
    this.server.emit("blood_stock.updated", payload);
  }

  emitRequestStatusChanged(payload: unknown) {
    this.server.emit("request.status_changed", payload);
  }

  emitBloodUnitExpiring(payload: unknown) {
    this.server.emit("blood_unit.expiring", payload);
  }
}

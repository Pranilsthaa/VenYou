import {
  Injectable,
  type ExecutionContext,
  type CallHandler,
  type NestInterceptor,
  type OnApplicationBootstrap,
  type BeforeApplicationShutdown,
} from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { tap } from "rxjs";
import { Server } from "socket.io";
import type { Request } from "express";

// Only send a cache topic. No buyer, organization or order identifiers.
const topics: Record<string, string> = {
  hold: "inventory",
  release: "inventory",
  pay: "sales",
  scan: "admission",
  venue: "venues",
  publish: "events",
  promo: "finance",
  expense: "finance",
};

@Injectable()
export class RefreshInterceptor
  implements NestInterceptor, OnApplicationBootstrap, BeforeApplicationShutdown
{
  private readonly io = new Server();
  constructor(private readonly host: HttpAdapterHost) {}

  onApplicationBootstrap() {
    this.io.attach(this.host.httpAdapter.getHttpServer(), {
      path: "/api/live",
      addTrailingSlash: false,
      transports: ["websocket", "polling"],
    });
  }
  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.method !== "POST") return next.handle();
    const topic =
      topics[request.path.replace(/\/$/, "").split("/").at(-1) ?? ""];
    if (!topic) return next.handle();
    return next.handle().pipe(tap(() => this.io.emit("refresh", topic)));
  }
  beforeApplicationShutdown() {
    this.io.disconnectSockets(true);
    this.io.engine.close();
  }
}

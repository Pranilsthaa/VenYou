import {
  createParamDecorator,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { createClient } from "@supabase/supabase-js";
import type { Request, Response } from "express";
import { config } from "../config";

export type Actor = { buyer: string; staff: string; email: string | null };
type AuthenticatedRequest = Request & { actor: Actor };
export const Public = Reflector.createDecorator<void>();
export const CurrentActor = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<AuthenticatedRequest>().actor,
);

@Injectable()
export class IdentityGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.get(Public, ctx.getHandler()) !== undefined) return true;
    const http = ctx.switchToHttp();
    http
      .getResponse<Response>()
      .setHeader("Cache-Control", "private, no-store");
    const req = http.getRequest<AuthenticatedRequest>();
    req.actor = await this.identify(req, http.getResponse());
    return true;
  }

  private async identify(req: Request, res: Response): Promise<Actor> {
    if (req.method === "POST" || req.method === "PATCH") {
      if (
        !req.is("application/json") ||
        req.headers["sec-fetch-site"] === "cross-site"
      )
        throw new ForbiddenException();
    }
    if (config.demo) {
      let sid = req.headers.cookie?.match(
        /(?:^|; )venue=([a-f0-9-]{36})(?:;|$)/,
      )?.[1];
      if (!sid) {
        sid = crypto.randomUUID();
        res.cookie("venue", sid, {
          httpOnly: true,
          sameSite: "strict",
          maxAge: 86400000 * 30,
        });
      }
      return { buyer: sid, staff: "demo0", email: null };
    }

    const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) throw new UnauthorizedException();
    const { supabaseUrl: url, supabaseKey: key } = config;
    if (!url || !key) throw new Error("Supabase configuration is missing");
    const { auth } = createClient(url, key);
    const { data } = await auth.getClaims(token);
    if (
      !data?.claims.sub ||
      data.claims.is_anonymous ||
      data.claims.iss !== url + "/auth/v1" ||
      data.claims.aud !== "authenticated" ||
      !data.claims.exp ||
      data.claims.exp <= Date.now() / 1000
    )
      throw new UnauthorizedException();
    return {
      staff: data.claims.sub,
      buyer: data.claims.sub,
      email: data.claims.email ?? null,
    };
  }
}

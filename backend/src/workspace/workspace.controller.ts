import {
  Controller,
  Get,
  Header,
  Param,
  ParseIntPipe,
  Query,
  StreamableFile,
} from "@nestjs/common";
import { Public, CurrentActor, type Actor } from "../auth/identity.guard";
import { WorkspaceService } from "./workspace.service";

@Controller()
export class WorkspaceController {
  constructor(private readonly workspace: WorkspaceService) {}

  @Public()
  @Get("health")
  health() {
    return this.workspace.health();
  }

  @Public()
  @Get("cover/:id")
  @Header("X-Content-Type-Options", "nosniff")
  async cover(@Param("id", ParseIntPipe) id: number) {
    return new StreamableFile(await this.workspace.cover(id), {
      type: "image/jpeg",
    });
  }

  @Get("session")
  async session(@CurrentActor() actor: Actor) {
    return {
      ...(await this.workspace.session(actor.staff)),
      userId: actor.buyer,
      email: actor.email,
    };
  }

  @Get("events")
  events(@CurrentActor() actor: Actor, @Query("mine") mine?: string) {
    return this.workspace.listings(mine === "1" ? actor.staff : undefined);
  }

  @Get("events/:id")
  event(@CurrentActor() actor: Actor, @Param("id", ParseIntPipe) id: number) {
    return this.workspace.event(actor.buyer, id);
  }

  @Get("tickets")
  tickets(@CurrentActor() actor: Actor) {
    return this.workspace.tickets(actor.buyer);
  }

  @Get("venues")
  venues(@CurrentActor() actor: Actor) {
    return this.workspace.venues(actor.staff);
  }

  @Get("venues/:id")
  venue(@CurrentActor() actor: Actor, @Param("id", ParseIntPipe) id: number) {
    return this.workspace.venue(actor.staff, id);
  }

  @Get("attendees")
  attendees(@CurrentActor() actor: Actor) {
    return this.workspace.attendees(actor.staff);
  }

  @Get("overview")
  overview(@CurrentActor() actor: Actor) {
    return this.workspace.overview(actor.staff);
  }

  @Get("finance")
  finance(@CurrentActor() actor: Actor) {
    return this.workspace.finance(actor.staff);
  }
}

import { Body, Controller, Get, Patch, Post } from "@nestjs/common";
import { CurrentActor, type Actor } from "../auth/identity.guard";
import { OrganizationService } from "./organization.service";
import * as schemas from "./organization.schemas";

@Controller("organizations")
export class OrganizationController {
  constructor(private readonly organizations: OrganizationService) {}
  @Get("current")
  current(@CurrentActor() actor: Actor) {
    return this.organizations.current(actor.staff);
  }
  @Post()
  create(
    @CurrentActor() actor: Actor,
    @Body({ schema: schemas.details }) input: schemas.Details,
  ) {
    return this.organizations.create(actor.staff, input);
  }
  @Patch("current")
  update(
    @CurrentActor() actor: Actor,
    @Body({ schema: schemas.changes }) input: schemas.Changes,
  ) {
    return this.organizations.update(actor.staff, input);
  }
}

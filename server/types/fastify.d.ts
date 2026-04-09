import "fastify";
import type { Auth0Claims } from "../auth/auth0";

declare module "fastify" {
  interface FastifyRequest {
    auth: Auth0Claims;
  }
}

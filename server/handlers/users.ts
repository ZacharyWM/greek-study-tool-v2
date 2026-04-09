import type { FastifyReply, FastifyRequest } from "fastify";
import { fetchAuth0UserInfo } from "../auth/auth0";
import { getDatabaseClient } from "../db/client";
import { getUserById, upsertUserFromAuth0 } from "../services/users";

async function upsert(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader) {
    await reply.code(401).send({ error: "Authorization header missing" });
    return;
  }

  try {
    const userInfo = await fetchAuth0UserInfo(authHeader);
    const userId = await upsertUserFromAuth0(getDatabaseClient(), userInfo);
    await reply.code(200).send({ userId });
  } catch (error) {
    request.log.error({ error }, "Failed to upsert user");
    await reply.code(500).send({ error: error instanceof Error ? error.message : "Failed to upsert user" });
  }
}

async function getById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
  const id = Number.parseInt(request.params.id, 10);
  if (Number.isNaN(id)) {
    await reply.code(400).send({ error: "User id is invalid" });
    return;
  }

  const user = await getUserById(getDatabaseClient(), id);
  if (!user) {
    await reply.code(404).send({ error: "User not found" });
    return;
  }

  await reply.code(200).send(user);
}

export default { getById, upsert };

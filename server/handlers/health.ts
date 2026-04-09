import type { FastifyReply, FastifyRequest } from "fastify";

async function get(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
  await reply.code(200).send();
}

export default { get };

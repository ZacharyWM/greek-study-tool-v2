import type { FastifyReply, FastifyRequest } from "fastify";
import { getDatabaseClient } from "../db/client";
import { deleteAnalysis, getAnalysesForUser, getAnalysisById, getLastUpdatedAnalysis, insertAnalysis, updateAnalysis, type AnalysisInput } from "../services/analyses";
import { getUserByIdpId } from "../services/users";

async function getCurrentUserId(request: FastifyRequest): Promise<number> {
  const user = await getUserByIdpId(getDatabaseClient(), request.auth.sub);
  if (!user) {
    throw new Error("Failed to get user ID");
  }
  return user.id;
}

async function create(request: FastifyRequest<{ Body: AnalysisInput }>, reply: FastifyReply): Promise<void> {
  try {
    const userId = await getCurrentUserId(request);
    const id = await insertAnalysis(getDatabaseClient(), userId, request.body);
    await reply.code(201).send({ id });
  } catch (error) {
    request.log.error({ error }, "Failed to create analysis");
    await reply.code(500).send({ error: error instanceof Error ? error.message : "Failed to create analysis" });
  }
}

async function update(request: FastifyRequest<{ Params: { id: string }; Body: AnalysisInput }>, reply: FastifyReply): Promise<void> {
  const analysisId = Number.parseInt(request.params.id, 10);
  if (Number.isNaN(analysisId)) {
    await reply.code(400).send({ error: "Invalid analysis ID" });
    return;
  }
  try {
    const userId = await getCurrentUserId(request);
    const updated = await updateAnalysis(getDatabaseClient(), analysisId, userId, request.body);
    if (!updated) {
      await reply.code(500).send({ error: "no analysis found with the given id for this user" });
      return;
    }
    await reply.code(200).send({ success: true });
  } catch (error) {
    request.log.error({ error }, "Failed to update analysis");
    await reply.code(500).send({ error: error instanceof Error ? error.message : "Failed to update analysis" });
  }
}

async function getById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
  const analysisId = Number.parseInt(request.params.id, 10);
  if (Number.isNaN(analysisId)) {
    await reply.code(400).send({ error: "Invalid analysis ID" });
    return;
  }
  try {
    const userId = await getCurrentUserId(request);
    const analysis = analysisId === 0 ? await getLastUpdatedAnalysis(getDatabaseClient(), userId) : await getAnalysisById(getDatabaseClient(), analysisId, userId);
    if (!analysis) {
      await reply.code(404).send({ error: analysisId == 0 ? "no analyses found for this user" : "analysis not found" });
      return;
    }
    await reply.code(200).send(analysis);
  } catch (error) {
    request.log.error({ error }, "Failed to fetch analysis");
    await reply.code(500).send({ error: error instanceof Error ? error.message : "Failed to fetch analysis" });
  }
}

async function list(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    const userId = await getCurrentUserId(request);
    const analyses = await getAnalysesForUser(getDatabaseClient(), userId);
    await reply.code(200).send(analyses);
  } catch (error) {
    request.log.error({ error }, "Failed to list analyses");
    await reply.code(500).send({ error: error instanceof Error ? error.message : "Failed to list analyses" });
  }
}

async function remove(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
  const analysisId = Number.parseInt(request.params.id, 10);
  if (Number.isNaN(analysisId)) {
    await reply.code(400).send({ error: "Invalid analysis ID" });
    return;
  }
  try {
    const userId = await getCurrentUserId(request);
    const deleted = await deleteAnalysis(getDatabaseClient(), analysisId, userId);
    if (!deleted) {
      await reply.code(500).send({ error: "no analysis found with the given id for this user" });
      return;
    }
    await reply.code(200).send({ success: true });
  } catch (error) {
    request.log.error({ error }, "Failed to delete analysis");
    await reply.code(500).send({ error: error instanceof Error ? error.message : "Failed to delete analysis" });
  }
}

export default { create, getById, list, remove, update };

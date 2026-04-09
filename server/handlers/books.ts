import type { FastifyReply, FastifyRequest } from "fastify";
import { getDatabaseClient } from "../db/client";
import { getBooks, getChapters, getVerses, getVersesWithWords } from "../services/books";
import { getStrongsWord, getStrongsWordByText } from "../services/strongs";

async function listBooks(_request: FastifyRequest, reply: FastifyReply): Promise<void> {
  try {
    const books = await getBooks(getDatabaseClient());
    await reply.code(200).send(books);
  } catch {
    await reply.code(500).send({ error: "Failed to retrieve books" });
  }
}

async function listChapters(request: FastifyRequest<{ Params: { bookId: string } }>, reply: FastifyReply): Promise<void> {
  const bookId = Number.parseInt(request.params.bookId, 10);
  if (Number.isNaN(bookId)) {
    await reply.code(400).send({ error: "bookId is required" });
    return;
  }
  try {
    const chapters = await getChapters(getDatabaseClient(), bookId);
    await reply.code(200).send(chapters);
  } catch {
    await reply.code(500).send({ error: "Failed to retrieve chapters" });
  }
}

async function listVerses(request: FastifyRequest<{ Params: { chapterId: string } }>, reply: FastifyReply): Promise<void> {
  const chapterId = Number.parseInt(request.params.chapterId, 10);
  if (Number.isNaN(chapterId)) {
    await reply.code(400).send({ error: "chapterId is required" });
    return;
  }
  try {
    const verses = await getVerses(getDatabaseClient(), chapterId);
    await reply.code(200).send(verses);
  } catch {
    await reply.code(500).send({ error: "Failed to retrieve verses" });
  }
}

async function listVersesWithWords(request: FastifyRequest<{ Querystring: { startId?: string; endId?: string } }>, reply: FastifyReply): Promise<void> {
  const startId = Number.parseInt(request.query.startId ?? "", 10);
  const endId = Number.parseInt(request.query.endId ?? "", 10);
  if (Number.isNaN(startId)) {
    await reply.code(400).send({ error: "startId is required" });
    return;
  }
  if (Number.isNaN(endId)) {
    await reply.code(400).send({ error: "endId is required" });
    return;
  }
  try {
    const verses = await getVersesWithWords(getDatabaseClient(), startId, endId);
    await reply.code(200).send(verses);
  } catch {
    await reply.code(500).send({ error: "Failed to retrieve verses" });
  }
}

async function strongsByCode(request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply): Promise<void> {
  if (!request.params.code) {
    await reply.code(400).send({ error: "code is required" });
    return;
  }
  const strongsWord = await getStrongsWord(getDatabaseClient(), request.params.code);
  if (!strongsWord) {
    await reply.code(500).send({ error: "Failed to retrieve strongs word" });
    return;
  }
  await reply.code(200).send(strongsWord);
}

async function strongsByText(request: FastifyRequest<{ Params: { text: string } }>, reply: FastifyReply): Promise<void> {
  if (!request.params.text) {
    await reply.code(400).send({ error: "text is required" });
    return;
  }
  const strongsWord = await getStrongsWordByText(getDatabaseClient(), request.params.text);
  if (!strongsWord) {
    await reply.code(500).send({ error: "Failed to retrieve strongs word by text" });
    return;
  }
  await reply.code(200).send(strongsWord);
}

export default { listBooks, listChapters, listVerses, listVersesWithWords, strongsByCode, strongsByText };

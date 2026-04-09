import type { FastifyInstance } from "fastify";
import { authPreHandler } from "../auth/auth0";
import analysesHandler from "../handlers/analyses";
import booksHandler from "../handlers/books";
import healthHandler from "../handlers/health";
import staticHandler from "../handlers/static";
import usersHandler from "../handlers/users";

export function registerRoutes(server: FastifyInstance): void {
  server.get("/healthcheck", healthHandler.get);

  server.register(async (protectedServer) => {
    protectedServer.addHook("preHandler", authPreHandler);
    protectedServer.get("/user/:id", usersHandler.getById);
    protectedServer.post("/user", usersHandler.upsert);
    protectedServer.post("/analyses", analysesHandler.create);
    protectedServer.patch("/analyses/:id", analysesHandler.update);
    protectedServer.get("/analyses/:id", analysesHandler.getById);
    protectedServer.get("/analyses", analysesHandler.list);
    protectedServer.delete("/analyses/:id", analysesHandler.remove);
    protectedServer.get("/books", booksHandler.listBooks);
    protectedServer.get("/books/:bookId/chapters", booksHandler.listChapters);
    protectedServer.get("/chapters/:chapterId/verses", booksHandler.listVerses);
    protectedServer.get("/verses", booksHandler.listVersesWithWords);
    protectedServer.get("/strongs/:code", booksHandler.strongsByCode);
    protectedServer.get("/word/:text/strongs", booksHandler.strongsByText);
  }, { prefix: "/api" });

  server.get("*", staticHandler.serve);
}

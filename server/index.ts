import Fastify from "fastify";
import { loadEnv } from "./env";
import { connectToDatabase } from "./db/client";
import { runMigrations } from "./db/migrate";
import { registerRoutes } from "./routes";

loadEnv();

const server = Fastify({ logger: true });
registerRoutes(server);

async function start(): Promise<void> {
  try {
    const port = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : 3000;
    const dbClient = await connectToDatabase();
    server.log.info("Connected to PostgreSQL");
    await runMigrations(dbClient, server.log);
    await server.listen({ port, host: "0.0.0.0" });
    server.log.info(`Server is running on http://localhost:${port}`);
  } catch (error) {
    server.log.error(error);
    process.exit(1);
  }
}

void start();

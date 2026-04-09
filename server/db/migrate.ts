import type { FastifyBaseLogger } from "fastify";
import type { Client } from "pg";
import { migrations } from "./migrations";

type AppliedMigrationRow = {
  name: string;
};

async function getAppliedMigrations(client: Client): Promise<Set<string>> {
  const tableExistsResult = await client.query<{ exists: string | null }>(
    "SELECT to_regclass('public.migrations') AS exists",
  );

  const tableExists = tableExistsResult.rows[0]?.exists !== null;
  if (!tableExists) {
    return new Set();
  }

  const appliedMigrationsResult = await client.query<AppliedMigrationRow>(
    "SELECT name FROM migrations",
  );

  return new Set(appliedMigrationsResult.rows.map((row) => row.name));
}

export async function runMigrations(
  client: Client,
  logger: FastifyBaseLogger,
): Promise<void> {
  const appliedMigrations = await getAppliedMigrations(client);

  for (const migration of migrations) {
    if (appliedMigrations.has(migration.name)) {
      logger.info(`Migration ${migration.name} already applied`);
      continue;
    }

    await client.query("BEGIN");
    try {
      await migration.up(client);
      await client.query("INSERT INTO migrations (name) VALUES ($1)", [migration.name]);
      await client.query("COMMIT");
      logger.info(`Migration ${migration.name} completed`);
    } catch (error) {
      await client.query("ROLLBACK");
      logger.error({ error }, `Migration ${migration.name} failed`);
      throw error;
    }
  }

  logger.info("Database migrations completed");
}

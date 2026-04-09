import { connectToDatabase } from "../server/db/client";
import { runMigrations } from "../server/db/migrate";

const logger = {
  error: console.error,
  info: console.log,
} as const;

async function main(): Promise<void> {
  const client = await connectToDatabase();
  await runMigrations(client, logger as never);
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

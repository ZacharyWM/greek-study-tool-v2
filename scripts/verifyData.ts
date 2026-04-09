import { connectToDatabase } from "../server/db/client";

async function main(): Promise<void> {
  const client = await connectToDatabase();
  const tables = ["users", "analyses", "books", "chapters", "verses", "words", "strongs"];
  for (const table of tables) {
    const result = await client.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM ${table}`);
    console.log(`${table}: ${Number.parseInt(result.rows[0].count, 10)}`);
  }
  await client.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

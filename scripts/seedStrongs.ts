import fs from "fs/promises";
import path from "path";
import { connectToDatabase } from "../server/db/client";

type StrongsDefinition = { number: number; definition: string };
type StrongsWord = { strong: string; definitions: StrongsDefinition[] };

async function main(): Promise<void> {
  const client = await connectToDatabase();
  const filePath = path.resolve(__dirname, "../data/strongs/strongs.json");
  const raw = await fs.readFile(filePath, "utf8");
  const words = JSON.parse(raw) as StrongsWord[];

  for (const word of words) {
    await client.query(
      `
        INSERT INTO strongs (code, definitions)
        VALUES ($1, $2::jsonb)
        ON CONFLICT (code) DO UPDATE SET definitions = EXCLUDED.definitions
      `,
      [word.strong, JSON.stringify(word.definitions)],
    );
  }

  await client.end();
  console.log(`Seeded ${words.length} Strong's entries`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

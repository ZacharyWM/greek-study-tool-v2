import { Client } from "pg";
import { getRequiredEnv } from "../server/env";
import { connectToDatabase } from "../server/db/client";

const sourceDatabaseUrl = getRequiredEnv("DATABASE_URL");

async function withSourceClient(): Promise<Client> {
  const client = new Client({ connectionString: sourceDatabaseUrl });
  await client.connect();
  return client;
}

async function resetSequence(client: Client, table: string): Promise<void> {
  const result = await client.query<{ max_id: number | null }>(
    `SELECT MAX(id) AS max_id FROM ${table}`,
  );
  const maxId = result.rows[0]?.max_id ?? 1;
  await client.query(
    `SELECT setval(pg_get_serial_sequence('${table}', 'id'), $1, true)`,
    [maxId],
  );
}

async function main(): Promise<void> {
  const sourceClient = await withSourceClient();
  const targetClient = await connectToDatabase();

  try {
    const [books, chapters, verses, words] = await Promise.all([
      sourceClient.query<{ id: number; title: string }>(
        "SELECT id, title FROM books ORDER BY id",
      ),
      sourceClient.query<{ id: number; book_id: number; number: number }>(
        "SELECT id, book_id, number FROM chapters ORDER BY id",
      ),
      sourceClient.query<{ id: number; chapter_id: number; number: number }>(
        "SELECT id, chapter_id, number FROM verses ORDER BY id",
      ),
      sourceClient.query<{
        id: number;
        verse_id: number;
        text: string;
        lemma: string | null;
        strong: string | null;
        morph: string | null;
      }>(
        "SELECT id, verse_id, text, lemma, strong, morph FROM words ORDER BY id",
      ),
    ]);

    await targetClient.query("BEGIN");
    await targetClient.query(
      "TRUNCATE TABLE words, verses, chapters, books RESTART IDENTITY CASCADE",
    );

    for (const row of books.rows) {
      await targetClient.query(
        "INSERT INTO books (id, title) VALUES ($1, $2)",
        [row.id, row.title],
      );
    }
    for (const row of chapters.rows) {
      await targetClient.query(
        "INSERT INTO chapters (id, book_id, number) VALUES ($1, $2, $3)",
        [row.id, row.book_id, row.number],
      );
    }
    for (const row of verses.rows) {
      await targetClient.query(
        "INSERT INTO verses (id, chapter_id, number) VALUES ($1, $2, $3)",
        [row.id, row.chapter_id, row.number],
      );
    }
    for (const row of words.rows) {
      await targetClient.query(
        "INSERT INTO words (id, verse_id, text, lemma, strong, morph) VALUES ($1, $2, $3, $4, $5, $6)",
        [row.id, row.verse_id, row.text, row.lemma, row.strong, row.morph],
      );
    }

    await resetSequence(targetClient, "books");
    await resetSequence(targetClient, "chapters");
    await resetSequence(targetClient, "verses");
    await resetSequence(targetClient, "words");

    await targetClient.query(`
      UPDATE strongs s
      SET lemma = source.lemma
      FROM (
        SELECT strong, MIN(lemma) AS lemma
        FROM words
        WHERE strong IS NOT NULL AND lemma IS NOT NULL AND lemma <> ''
        GROUP BY strong
      ) AS source
      WHERE s.code = source.strong
    `);

    await targetClient.query("COMMIT");
    console.log(
      `Imported ${books.rowCount} books, ${chapters.rowCount} chapters, ${verses.rowCount} verses, and ${words.rowCount} words from ${sourceDatabaseUrl}`,
    );
  } catch (error) {
    await targetClient.query("ROLLBACK");
    throw error;
  } finally {
    await sourceClient.end();
    await targetClient.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

import type { Client } from "pg";

export type StrongsDefinition = { number: number; definition: string };
export type StrongsWord = { strong: string; lemma: string; definitions: StrongsDefinition[] };

export async function getStrongsWord(client: Client, code: string): Promise<StrongsWord | null> {
  const result = await client.query<{ code: string; lemma: string | null; definitions: StrongsDefinition[] }>(
    "SELECT code, lemma, definitions FROM strongs WHERE code = $1",
    [code],
  );
  const row = result.rows[0];
  return row ? { strong: row.code, lemma: row.lemma ?? "", definitions: row.definitions } : null;
}

export async function getStrongsWordByText(client: Client, text: string): Promise<StrongsWord | null> {
  const result = await client.query<{ code: string; lemma: string | null; definitions: StrongsDefinition[] }>(
    `
      SELECT s.code, s.lemma, s.definitions
      FROM words w
      JOIN strongs s ON w.strong = s.code
      WHERE w.text = $1
      LIMIT 1
    `,
    [text],
  );
  const row = result.rows[0];
  return row ? { strong: row.code, lemma: row.lemma ?? "", definitions: row.definitions } : null;
}

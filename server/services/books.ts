import type { Client } from "pg";

export type Book = { id: number; title: string };
export type Chapter = { id: number; bookId: number; number: number };
export type VerseWord = {
  id: number;
  verseId: number;
  text: string;
  lemma: string;
  strong: string;
  morph: string;
  definition: string;
};
export type Verse = { id: number; chapterId: number; number: number; words?: VerseWord[] };

export async function getBooks(client: Client): Promise<Book[]> {
  const result = await client.query<Book>("SELECT id, title FROM books ORDER BY id");
  return result.rows;
}

export async function getChapters(client: Client, bookId: number): Promise<Chapter[]> {
  const result = await client.query<{ id: number; book_id: number; number: number }>(
    "SELECT id, book_id, number FROM chapters WHERE book_id = $1 ORDER BY number",
    [bookId],
  );
  return result.rows.map((row) => ({ id: row.id, bookId: row.book_id, number: row.number }));
}

export async function getVerses(client: Client, chapterId: number): Promise<Verse[]> {
  const result = await client.query<{ id: number; chapter_id: number; number: number }>(
    "SELECT id, chapter_id, number FROM verses WHERE chapter_id = $1 ORDER BY number",
    [chapterId],
  );
  return result.rows.map((row) => ({ id: row.id, chapterId: row.chapter_id, number: row.number }));
}

export async function getVersesWithWords(client: Client, startId: number, endId: number): Promise<Verse[]> {
  const result = await client.query<{
    verse_id: number;
    chapter_id: number;
    verse_number: number;
    word_id: number | null;
    text: string | null;
    lemma: string | null;
    strong: string | null;
    morph: string | null;
    definition: string | null;
  }>(
    `
      SELECT v.id AS verse_id, v.chapter_id, v.number AS verse_number,
             w.id AS word_id, w.text, w.lemma, w.strong, w.morph,
             COALESCE(s.definitions->0->>'definition', '') AS definition
      FROM verses v
      LEFT JOIN words w ON w.verse_id = v.id
      LEFT JOIN strongs s ON w.strong = s.code
      WHERE v.id BETWEEN $1 AND $2
      ORDER BY v.id, w.id
    `,
    [startId, endId],
  );

  const verses = new Map<number, Verse>();
  const order: number[] = [];

  for (const row of result.rows) {
    let verse = verses.get(row.verse_id);
    if (!verse) {
      verse = { id: row.verse_id, chapterId: row.chapter_id, number: row.verse_number, words: [] };
      verses.set(row.verse_id, verse);
      order.push(row.verse_id);
    }

    if (row.word_id === null) {
      continue;
    }

    verse.words!.push({
      id: row.word_id,
      verseId: row.verse_id,
      text: row.text ?? "",
      lemma: row.lemma ?? "",
      strong: row.strong ?? "",
      morph: row.morph ?? "",
      definition: row.definition ?? "",
    });
  }

  return order.map((id) => verses.get(id)!).filter(Boolean);
}

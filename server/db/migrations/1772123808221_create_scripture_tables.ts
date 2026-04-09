import type { Client } from "pg";

export const migration = {
  name: "1772123808221_create_scripture_tables",
  up: async (client: Client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS books (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS chapters (
        id SERIAL PRIMARY KEY,
        book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
        number INTEGER NOT NULL
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_chapters_book_id ON chapters(book_id)
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS verses (
        id SERIAL PRIMARY KEY,
        chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
        number INTEGER NOT NULL,
        UNIQUE(chapter_id, number)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_verses_chapter_id ON verses(chapter_id)
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS words (
        id SERIAL PRIMARY KEY,
        verse_id INTEGER NOT NULL REFERENCES verses(id) ON DELETE CASCADE,
        text VARCHAR(255) NOT NULL,
        lemma VARCHAR(255),
        strong VARCHAR(50),
        morph VARCHAR(50)
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_words_verse_id ON words(verse_id)
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_words_strong ON words(strong)
    `);
  },
};

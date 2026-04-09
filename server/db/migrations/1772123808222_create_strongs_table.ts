import type { Client } from "pg";

export const migration = {
  name: "1772123808222_create_strongs_table",
  up: async (client: Client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS strongs (
        id SERIAL PRIMARY KEY,
        code VARCHAR(10) NOT NULL UNIQUE,
        lemma VARCHAR(50),
        definitions JSONB NOT NULL
      )
    `);
  },
};

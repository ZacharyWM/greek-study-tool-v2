import type { Client } from "pg";

export const migration = {
  name: "1772123808219_create_migrations_table",
  up: async (client: Client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
  },
};

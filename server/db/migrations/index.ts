import { migration as createMigrationsTable } from "./1772123808219_create_migrations_table";
import { migration as createUsersAndAnalysesTables } from "./1772123808220_create_users_and_analyses_tables";
import { migration as createScriptureTables } from "./1772123808221_create_scripture_tables";
import { migration as createStrongsTable } from "./1772123808222_create_strongs_table";

export const migrations = [
  createMigrationsTable,
  createUsersAndAnalysesTables,
  createScriptureTables,
  createStrongsTable,
];

import { Client } from "pg";
import { getRequiredEnv } from "../env";

let client: Client | null = null;

export async function connectToDatabase(): Promise<Client> {
  if (client) {
    return client;
  }

  const connectionUrl = new URL(getRequiredEnv("DATABASE_URL"));
  const isProduction = process.env.NODE_ENV === "production";
  connectionUrl.searchParams.delete("sslmode");

  client = new Client({
    connectionString: connectionUrl.toString(),
    ssl: isProduction ? { rejectUnauthorized: false } : undefined,
  });

  await client.connect();
  return client;
}

export function getDatabaseClient(): Client {
  if (!client) {
    throw new Error("Database client is not connected");
  }

  return client;
}

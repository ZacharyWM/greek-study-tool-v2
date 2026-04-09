import type { Client } from "pg";

export type Analysis = {
  id: number;
  user_id: number;
  title: string;
  description: string;
  details?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type AnalysisInput = {
  title: string;
  description: string;
  details?: Record<string, unknown>;
};

export async function insertAnalysis(client: Client, userId: number, analysis: AnalysisInput): Promise<number> {
  const result = await client.query<{ id: number }>(
    `
      INSERT INTO analyses (user_id, details, title, description)
      VALUES ($1, $2::jsonb, $3, $4)
      RETURNING id
    `,
    [userId, JSON.stringify(analysis.details ?? {}), analysis.title, analysis.description],
  );

  return result.rows[0].id;
}

export async function updateAnalysis(
  client: Client,
  analysisId: number,
  userId: number,
  analysis: AnalysisInput,
): Promise<boolean> {
  const result = await client.query(
    `
      UPDATE analyses
      SET details = $1::jsonb,
          updated_at = NOW(),
          title = $2,
          description = $3
      WHERE id = $4 AND user_id = $5
    `,
    [JSON.stringify(analysis.details ?? {}), analysis.title, analysis.description, analysisId, userId],
  );

  return (result.rowCount ?? 0) > 0;
}

export async function getAnalysisById(client: Client, analysisId: number, userId: number): Promise<Analysis | null> {
  const result = await client.query<Analysis>(
    `
      SELECT id, user_id, title, description, details, created_at::text, updated_at::text
      FROM analyses
      WHERE id = $1 AND user_id = $2
    `,
    [analysisId, userId],
  );

  return result.rows[0] ?? null;
}

export async function getLastUpdatedAnalysis(client: Client, userId: number): Promise<Analysis | null> {
  const result = await client.query<Analysis>(
    `
      SELECT id, user_id, title, description, details, created_at::text, updated_at::text
      FROM analyses
      WHERE user_id = $1
      ORDER BY updated_at DESC
      LIMIT 1
    `,
    [userId],
  );

  return result.rows[0] ?? null;
}

export async function getAnalysesForUser(client: Client, userId: number): Promise<Analysis[]> {
  const result = await client.query<Analysis>(
    `
      SELECT id, user_id, title, description, created_at::text, updated_at::text, details
      FROM analyses
      WHERE user_id = $1
      ORDER BY updated_at DESC
    `,
    [userId],
  );

  return result.rows;
}

export async function deleteAnalysis(client: Client, analysisId: number, userId: number): Promise<boolean> {
  const result = await client.query("DELETE FROM analyses WHERE id = $1 AND user_id = $2", [analysisId, userId]);
  return (result.rowCount ?? 0) > 0;
}

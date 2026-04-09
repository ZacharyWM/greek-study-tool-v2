import type { Client } from "pg";
import type { Auth0UserInfo } from "../auth/auth0";

export type User = {
  id: number;
  idpId: string;
  firstName: string;
  lastName: string;
  nickname: string;
  name: string;
  picture: string;
  email: string;
  emailVerified: boolean;
};

function mapAuth0User(userInfo: Auth0UserInfo): Omit<User, "id"> {
  return {
    idpId: userInfo.sub,
    firstName: userInfo.given_name,
    lastName: userInfo.family_name,
    nickname: userInfo.nickname,
    name: userInfo.name,
    picture: userInfo.picture,
    email: userInfo.email,
    emailVerified: userInfo.email_verified,
  };
}

export async function upsertUserFromAuth0(client: Client, userInfo: Auth0UserInfo): Promise<number> {
  const user = mapAuth0User(userInfo);
  const result = await client.query<{ id: number }>(
    `
      INSERT INTO users (idp_id, first_name, last_name, nickname, name, picture, email, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (idp_id) DO UPDATE SET
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        nickname = EXCLUDED.nickname,
        name = EXCLUDED.name,
        picture = EXCLUDED.picture,
        email = EXCLUDED.email,
        email_verified = EXCLUDED.email_verified,
        updated_at = NOW()
      RETURNING id
    `,
    [user.idpId, user.firstName, user.lastName, user.nickname, user.name, user.picture, user.email, user.emailVerified],
  );

  return result.rows[0].id;
}

export async function getUserById(client: Client, id: number): Promise<{ id: number; name: string } | null> {
  const result = await client.query<{ id: number; name: string }>("SELECT id, name FROM users WHERE id = $1", [id]);
  return result.rows[0] ?? null;
}

export async function getUserByIdpId(client: Client, idpId: string): Promise<User | null> {
  const result = await client.query<{
    id: number;
    idp_id: string;
    first_name: string;
    last_name: string;
    nickname: string;
    name: string;
    picture: string;
    email: string;
    email_verified: boolean;
  }>(
    `
      SELECT id, idp_id, first_name, last_name, nickname, name, picture, email, email_verified
      FROM users
      WHERE idp_id = $1
    `,
    [idpId],
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    idpId: row.idp_id,
    firstName: row.first_name,
    lastName: row.last_name,
    nickname: row.nickname,
    name: row.name,
    picture: row.picture,
    email: row.email,
    emailVerified: row.email_verified,
  };
}

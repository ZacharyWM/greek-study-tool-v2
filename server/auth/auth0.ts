import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";
import type { FastifyReply, FastifyRequest } from "fastify";

export type Auth0Claims = JWTPayload & {
  sub: string;
};

type Auth0Config = {
  domain: string;
  audience: string;
  userInfoUrl: string;
};

const defaultConfig: Auth0Config = {
  domain: process.env.AUTH0_DOMAIN ?? "zachsauth.us.auth0.com",
  audience:
    process.env.AUTH0_AUDIENCE ?? "https://zachsauth.us.auth0.com/api/v2/",
  userInfoUrl:
    process.env.AUTH0_USER_INFO_URL ?? "https://zachsauth.us.auth0.com/userinfo",
};

const issuer = new URL(`https://${defaultConfig.domain}/`);
const jwks = createRemoteJWKSet(new URL(`https://${defaultConfig.domain}/.well-known/jwks.json`));

export async function verifyAccessToken(token: string): Promise<Auth0Claims> {
  const { payload } = await jwtVerify(token, jwks, {
    issuer: issuer.toString(),
    audience: [defaultConfig.audience, defaultConfig.userInfoUrl],
  });

  if (typeof payload.sub !== "string" || payload.sub.length === 0) {
    throw new Error("JWT payload is missing sub");
  }

  return payload as Auth0Claims;
}

export async function authPreHandler(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    await reply.code(401).send({ message: "Authorization header missing or invalid" });
    return;
  }

  const token = authHeader.slice("Bearer ".length);
  try {
    request.auth = await verifyAccessToken(token);
  } catch (error) {
    request.log.error({ error }, "Failed to validate JWT");
    await reply.code(401).send({ message: "Failed to validate JWT" });
  }
}

export type Auth0UserInfo = {
  sub: string;
  given_name: string;
  family_name: string;
  nickname: string;
  name: string;
  picture: string;
  updated_at: string;
  email: string;
  email_verified: boolean;
};

export async function fetchAuth0UserInfo(authHeader: string): Promise<Auth0UserInfo> {
  const response = await fetch(defaultConfig.userInfoUrl, {
    headers: {
      Authorization: authHeader,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`received non-200 response from Auth0: ${response.status}, body: ${body}`);
  }

  return (await response.json()) as Auth0UserInfo;
}

export type Auth0ClientConfig = {
  domain: string;
  clientId: string;
  audience: string;
};

const defaultConfig: Auth0ClientConfig = {
  domain: "zachsauth.us.auth0.com",
  clientId: "epvq6lnMUVpNxVOYaoYtADPxeFwqgcY0",
  audience: "https://zachsauth.us.auth0.com/api/v2/",
};

export function getConfig(): Auth0ClientConfig {
  return {
    domain: import.meta.env.VITE_AUTH0_DOMAIN ?? defaultConfig.domain,
    clientId: import.meta.env.VITE_AUTH0_CLIENT_ID ?? defaultConfig.clientId,
    audience: import.meta.env.VITE_AUTH0_AUDIENCE ?? defaultConfig.audience,
  };
}

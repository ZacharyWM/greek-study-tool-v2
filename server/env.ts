import dotenv from "dotenv";

let didLoadEnv = false;

export function loadEnv(): void {
  if (didLoadEnv) {
    return;
  }

  dotenv.config();
  dotenv.config({ path: ".env.local", override: true });
  didLoadEnv = true;
}

export function getRequiredEnv(name: string): string {
  loadEnv();

  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
}

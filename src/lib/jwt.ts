import "dotenv/config";

import jwt from "jsonwebtoken";

const configuredJwtSecret = process.env.JWT_SECRET;

if (
  !configuredJwtSecret ||
  Buffer.byteLength(configuredJwtSecret, "utf8") < 32
) {
  throw new Error("La variable de entorno JWT_SECRET debe tener al menos 32 bytes.");
}

const jwtSecret: string = configuredJwtSecret;

export const jwtAlgorithm = "HS256" as const;
export const jwtExpiration = "1h";

export function createAccessToken(userId: number): string {
  return jwt.sign({}, jwtSecret, {
    algorithm: jwtAlgorithm,
    expiresIn: jwtExpiration,
    subject: String(userId),
  });
}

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

export interface AuthenticatedIdentity {
  userId: number;
}

export function createAccessToken(userId: number): string {
  return jwt.sign({}, jwtSecret, {
    algorithm: jwtAlgorithm,
    expiresIn: jwtExpiration,
    subject: String(userId),
  });
}

export function verifyAccessToken(token: string): AuthenticatedIdentity {
  const payload = jwt.verify(token, jwtSecret, {
    algorithms: [jwtAlgorithm],
  });

  if (
    typeof payload === "string" ||
    typeof payload.sub !== "string" ||
    !/^[1-9]\d*$/.test(payload.sub)
  ) {
    throw new jwt.JsonWebTokenError("El token no contiene una identidad válida.");
  }

  const userId = Number(payload.sub);

  if (!Number.isSafeInteger(userId)) {
    throw new jwt.JsonWebTokenError("El token no contiene una identidad válida.");
  }

  return { userId };
}

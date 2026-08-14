import type { RequestHandler, Response } from "express";

import { verifyAccessToken } from "../lib/jwt.js";

function unauthorized(response: Response): void {
  response.set("WWW-Authenticate", "Bearer");
  response.status(401).json({ error: "No autorizado." });
}

export const authenticateJwt: RequestHandler = (request, response, next) => {
  const authorization = request.get("authorization");

  if (!authorization) {
    unauthorized(response);
    return;
  }

  const parts = authorization.trim().split(/\s+/);

  if (
    parts.length !== 2 ||
    parts[0]?.toLowerCase() !== "bearer" ||
    !parts[1]
  ) {
    unauthorized(response);
    return;
  }

  try {
    request.auth = Object.freeze(verifyAccessToken(parts[1]));
    next();
  } catch {
    unauthorized(response);
  }
};

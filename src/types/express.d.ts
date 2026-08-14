import type { AuthenticatedIdentity } from "../lib/jwt.js";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedIdentity;
    }
  }
}

export {};

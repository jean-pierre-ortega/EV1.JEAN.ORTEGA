import { Router } from "express";

import { authenticateJwt } from "../middleware/authenticate-jwt.js";

const protectedRouter = Router();

protectedRouter.get("/", authenticateJwt, (request, response) => {
  response.status(200).json({
    message: "Acceso autorizado.",
    usuarioId: request.auth!.userId,
  });
});

export default protectedRouter;

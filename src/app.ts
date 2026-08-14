import express from "express";

import { errorHandler } from "./middleware/error-handler.js";
import authRouter from "./routes/auth.routes.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRouter);

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(errorHandler);

export default app;

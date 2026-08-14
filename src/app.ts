import express from "express";

import { errorHandler } from "./middleware/error-handler.js";
import authRouter from "./routes/auth.routes.js";
import projectRouter from "./routes/project.routes.js";
import protectedRouter from "./routes/protected.routes.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/projects", projectRouter);
app.use("/api/protected", protectedRouter);

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(errorHandler);

export default app;

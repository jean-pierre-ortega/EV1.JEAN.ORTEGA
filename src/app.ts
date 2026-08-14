import path from "node:path";
import { fileURLToPath } from "node:url";

import express from "express";

import { errorHandler } from "./middleware/error-handler.js";
import authRouter from "./routes/auth.routes.js";
import projectRouter from "./routes/project.routes.js";
import protectedRouter from "./routes/protected.routes.js";

const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.resolve(currentDirectory, "../public");

app.use(express.json());
app.use(express.static(publicDirectory, { extensions: ["html"] }));

app.get("/", (_request, response) => {
  response.redirect("/login");
});

app.use("/api/auth", authRouter);
app.use("/api/projects", projectRouter);
app.use("/api/protected", protectedRouter);

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(errorHandler);

export default app;

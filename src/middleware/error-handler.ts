import type { ErrorRequestHandler } from "express";

interface JsonSyntaxError extends SyntaxError {
  body?: unknown;
  status?: number;
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  _next,
) => {
  const jsonError = error as JsonSyntaxError;

  if (
    error instanceof SyntaxError &&
    jsonError.status === 400 &&
    "body" in jsonError
  ) {
    response.status(400).json({ error: "El cuerpo debe contener JSON válido." });
    return;
  }

  console.error("Error inesperado al procesar la solicitud:", error);
  response.status(500).json({ error: "Ocurrió un error interno." });
};

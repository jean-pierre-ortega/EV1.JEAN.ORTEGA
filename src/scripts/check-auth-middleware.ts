import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

import jwt from "jsonwebtoken";

import app from "../app.js";
import { prisma } from "../lib/prisma.js";

interface ApiResponse {
  error?: string;
  message?: string;
  token?: string;
  usuario?: {
    correo: string;
    id: number;
    nombre: string;
  };
  usuarioId?: number;
}

const server = app.listen(0, "127.0.0.1");

await new Promise<void>((resolve, reject) => {
  server.once("listening", resolve);
  server.once("error", reject);
});

const { port } = server.address() as AddressInfo;
const baseUrl = `http://127.0.0.1:${port}`;
const normalizedEmail = `stage6-${Date.now()}@example.com`;
const password = "middleware1!";
const usersBefore = await prisma.usuario.count();
let testError: unknown;

async function postJson(path: string, body: unknown): Promise<ApiResponse> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  assert.ok(response.ok);
  return (await response.json()) as ApiResponse;
}

async function getProtected(authorization?: string): Promise<Response> {
  return fetch(`${baseUrl}/api/protected`, {
    headers: authorization === undefined ? undefined : { Authorization: authorization },
  });
}

async function expectUnauthorized(authorization?: string): Promise<void> {
  const response = await getProtected(authorization);
  const body = (await response.json()) as ApiResponse;

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("www-authenticate"), "Bearer");
  assert.deepEqual(body, { error: "No autorizado." });
}

try {
  const registration = await postJson("/api/auth/register", {
    nombre: "Usuario Middleware",
    correo: normalizedEmail,
    clave: password,
  });
  const login = await postJson("/api/auth/login", {
    correo: normalizedEmail,
    clave: password,
  });

  assert.equal(typeof registration.usuario?.id, "number");
  assert.equal(typeof login.token, "string");

  const validToken = login.token!;
  const jwtSecret = process.env.JWT_SECRET;
  assert.ok(jwtSecret);

  const tamperedToken = `${validToken.slice(0, -1)}${
    validToken.endsWith("a") ? "b" : "a"
  }`;
  const wrongSecretToken = jwt.sign({}, "x".repeat(32), {
    algorithm: "HS256",
    expiresIn: "1h",
    subject: String(registration.usuario!.id),
  });
  const wrongAlgorithmToken = jwt.sign({}, jwtSecret, {
    algorithm: "HS384",
    expiresIn: "1h",
    subject: String(registration.usuario!.id),
  });
  const expiredToken = jwt.sign({}, jwtSecret, {
    algorithm: "HS256",
    expiresIn: -1,
    subject: String(registration.usuario!.id),
  });
  const missingSubjectToken = jwt.sign({}, jwtSecret, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
  const invalidSubjectTokens = ["abc", "0", "-1", "1.5", "9007199254740992"].map(
    (subject) =>
      jwt.sign({}, jwtSecret, {
        algorithm: "HS256",
        expiresIn: "1h",
        subject,
      }),
  );

  const invalidHeaders: Array<string | undefined> = [
    undefined,
    "Bearer",
    "Basic token",
    validToken,
    "Bearer token extra",
    "Bearer not-a-token",
    `Bearer ${tamperedToken}`,
    `Bearer ${wrongSecretToken}`,
    `Bearer ${wrongAlgorithmToken}`,
    `Bearer ${expiredToken}`,
    `Bearer ${missingSubjectToken}`,
    ...invalidSubjectTokens.map((token) => `Bearer ${token}`),
  ];

  for (const authorization of invalidHeaders) {
    await expectUnauthorized(authorization);
  }

  const protectedResponse = await getProtected(`bEaReR   ${validToken}`);
  const protectedBody = (await protectedResponse.json()) as ApiResponse;

  assert.equal(protectedResponse.status, 200);
  assert.equal(protectedResponse.headers.get("www-authenticate"), null);
  assert.deepEqual(protectedBody, {
    message: "Acceso autorizado.",
    usuarioId: registration.usuario!.id,
  });
} catch (error: unknown) {
  testError = error;
} finally {
  await prisma.usuario.deleteMany({ where: { correo: normalizedEmail } });

  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });

  const usersAfter = await prisma.usuario.count();

  if (usersAfter !== usersBefore && testError === undefined) {
    testError = new Error("La comprobación no restauró la cantidad inicial de usuarios.");
  }

  await prisma.$disconnect();
}

if (testError !== undefined) {
  throw testError;
}

console.log("Middleware JWT y ruta protegida verificados; datos de prueba eliminados.");

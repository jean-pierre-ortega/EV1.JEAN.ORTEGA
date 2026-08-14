import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

import jwt, { type JwtPayload } from "jsonwebtoken";

import app from "../app.js";
import { jwtAlgorithm } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";

interface ApiResponse {
  details?: Record<string, string>;
  error?: string;
  token?: string;
  usuario?: {
    correo: string;
    id: number;
    nombre: string;
  };
}

const server = app.listen(0, "127.0.0.1");

await new Promise<void>((resolve, reject) => {
  server.once("listening", resolve);
  server.once("error", reject);
});

const { port } = server.address() as AddressInfo;
const baseUrl = `http://127.0.0.1:${port}/api/auth`;
const normalizedEmail = `stage5-${Date.now()}@example.com`;
const password = "loginok1!";
const usersBefore = await prisma.usuario.count();
let testError: unknown;

async function postJson(path: string, body?: unknown): Promise<Response> {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function expectBadRequest(body?: unknown): Promise<void> {
  const response = await postJson("/login", body);
  const payload = (await response.json()) as ApiResponse;

  assert.equal(response.status, 400);
  assert.equal(typeof payload.error, "string");
  assert.equal(payload.token, undefined);
}

try {
  const registration = await postJson("/register", {
    nombre: "Usuario Login",
    correo: normalizedEmail,
    clave: password,
  });
  const registrationBody = (await registration.json()) as ApiResponse;

  assert.equal(registration.status, 201);
  assert.equal(typeof registrationBody.usuario?.id, "number");

  const login = await postJson("/login", {
    correo: ` ${normalizedEmail.toUpperCase()} `,
    clave: password,
    campoExtra: "ignorado",
  });
  const loginBody = (await login.json()) as ApiResponse;

  assert.equal(login.status, 200);
  assert.equal(typeof loginBody.token, "string");
  assert.deepEqual(loginBody.usuario, registrationBody.usuario);
  assert.equal("clave" in (loginBody.usuario ?? {}), false);

  const jwtSecret = process.env.JWT_SECRET;
  assert.ok(jwtSecret);

  const completeToken = jwt.decode(loginBody.token!, { complete: true });
  assert.ok(completeToken);
  assert.equal(completeToken.header.alg, "HS256");

  const verified = jwt.verify(loginBody.token!, jwtSecret, {
    algorithms: [jwtAlgorithm],
  });
  assert.equal(typeof verified, "object");

  const payload = verified as JwtPayload;
  assert.equal(payload.sub, String(registrationBody.usuario?.id));
  assert.equal(typeof payload.iat, "number");
  assert.equal(typeof payload.exp, "number");
  assert.equal(payload.exp! - payload.iat!, 3600);
  assert.deepEqual(Object.keys(payload).sort(), ["exp", "iat", "sub"]);

  const invalidCredentials = [
    { correo: normalizedEmail, clave: "incorrecta1!" },
    { correo: `missing-${Date.now()}@example.com`, clave: password },
  ];
  let expectedUnauthorizedBody: ApiResponse | undefined;

  for (const credentials of invalidCredentials) {
    const response = await postJson("/login", credentials);
    const body = (await response.json()) as ApiResponse;

    assert.equal(response.status, 401);
    assert.equal(body.token, undefined);

    if (expectedUnauthorizedBody === undefined) {
      expectedUnauthorizedBody = body;
    } else {
      assert.deepEqual(body, expectedUnauthorizedBody);
    }
  }

  assert.deepEqual(expectedUnauthorizedBody, {
    error: "Credenciales incorrectas.",
  });

  const validBase = { correo: normalizedEmail, clave: password };
  const invalidBodies: unknown[] = [
    undefined,
    null,
    [],
    {},
    { ...validBase, correo: 123 },
    { ...validBase, clave: false },
    { ...validBase, correo: "correo-invalido" },
    { ...validBase, clave: "" },
    { ...validBase, clave: `login1!${"😀".repeat(17)}` },
  ];

  for (const body of invalidBodies) {
    await expectBadRequest(body);
  }

  const malformedJson = await fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  const malformedBody = (await malformedJson.json()) as ApiResponse;

  assert.equal(malformedJson.status, 400);
  assert.equal(malformedBody.token, undefined);
  assert.equal(malformedBody.error, "El cuerpo debe contener JSON válido.");
  assert.equal(await prisma.usuario.count(), usersBefore + 1);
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

console.log("Inicio de sesión y JWT verificados; datos de prueba eliminados.");

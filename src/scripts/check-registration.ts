import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

import bcrypt from "bcrypt";

import app from "../app.js";
import { prisma } from "../lib/prisma.js";

interface ApiResponse {
  details?: Record<string, string>;
  error?: string;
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
const endpoint = `http://127.0.0.1:${port}/api/auth/register`;
const normalizedEmail = `stage4-${Date.now()}@example.com`;
const raceEmail = `stage4-race-${Date.now()}@example.com`;
const originalPassword = "segura1!";
const usersBefore = await prisma.usuario.count();
let testError: unknown;

async function postBody(body?: unknown): Promise<Response> {
  return fetch(endpoint, {
    method: "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function expectBadRequest(body?: unknown): Promise<void> {
  const response = await postBody(body);
  const payload = (await response.json()) as ApiResponse;

  assert.equal(response.status, 400);
  assert.equal(typeof payload.error, "string");
}

try {
  const registration = await postBody({
    nombre: "  Ana Pérez  ",
    correo: ` ${normalizedEmail.toUpperCase()} `,
    clave: originalPassword,
    rol: "ignorado",
  });
  const registrationBody = (await registration.json()) as ApiResponse;

  assert.equal(registration.status, 201);
  assert.deepEqual(registrationBody.usuario, {
    id: registrationBody.usuario?.id,
    nombre: "Ana Pérez",
    correo: normalizedEmail,
  });
  assert.equal("clave" in (registrationBody.usuario ?? {}), false);

  const storedUser = await prisma.usuario.findUniqueOrThrow({
    where: { correo: normalizedEmail },
  });

  assert.notEqual(storedUser.clave, originalPassword);
  assert.equal(bcrypt.getRounds(storedUser.clave), 12);
  assert.equal(await bcrypt.compare(originalPassword, storedUser.clave), true);

  for (const correo of [
    normalizedEmail,
    ` ${normalizedEmail.toUpperCase()} `,
  ]) {
    const duplicate = await postBody({
      nombre: "Otro nombre",
      correo,
      clave: originalPassword,
    });
    const duplicateBody = (await duplicate.json()) as ApiResponse;

    assert.equal(duplicate.status, 409);
    assert.equal(duplicateBody.error, "El correo ya está registrado.");
  }

  assert.equal(
    await prisma.usuario.count({ where: { correo: normalizedEmail } }),
    1,
  );

  const concurrentResponses = await Promise.all([
    postBody({
      nombre: "Usuario concurrente uno",
      correo: raceEmail,
      clave: originalPassword,
    }),
    postBody({
      nombre: "Usuario concurrente dos",
      correo: raceEmail,
      clave: originalPassword,
    }),
  ]);
  const concurrentStatuses = concurrentResponses
    .map((response) => response.status)
    .sort();

  assert.deepEqual(concurrentStatuses, [201, 409]);
  assert.equal(await prisma.usuario.count({ where: { correo: raceEmail } }), 1);
  await prisma.usuario.deleteMany({ where: { correo: raceEmail } });

  const validBase = {
    nombre: "Usuario válido",
    correo: `invalid-${Date.now()}@example.com`,
    clave: originalPassword,
  };

  const invalidBodies: unknown[] = [
    undefined,
    null,
    [],
    {},
    { ...validBase, nombre: 123 },
    { ...validBase, correo: true },
    { ...validBase, clave: null },
    { ...validBase, nombre: "   " },
    { ...validBase, nombre: "a".repeat(101) },
    { ...validBase, correo: "correo-invalido" },
    { ...validBase, correo: `${"a".repeat(180)}@example.com` },
    { ...validBase, clave: "abc1!" },
    { ...validBase, clave: "segura!!" },
    { ...validBase, clave: "segura12" },
    { ...validBase, clave: `segura1!${"😀".repeat(17)}` },
  ];

  for (const body of invalidBodies) {
    await expectBadRequest(body);
  }

  const malformedJson = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{",
  });
  const malformedBody = (await malformedJson.json()) as ApiResponse;

  assert.equal(malformedJson.status, 400);
  assert.equal(malformedBody.error, "El cuerpo debe contener JSON válido.");
  assert.equal(await prisma.usuario.count(), usersBefore + 1);
} catch (error: unknown) {
  testError = error;
} finally {
  await prisma.usuario.deleteMany({
    where: { correo: { in: [normalizedEmail, raceEmail] } },
  });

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

console.log("Registro verificado correctamente y datos de prueba eliminados.");

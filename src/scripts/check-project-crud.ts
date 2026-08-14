import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

import app from "../app.js";
import { prisma } from "../lib/prisma.js";

interface ProjectResponse {
  error?: string;
  proyecto?: ProjectView;
  proyectos?: ProjectView[];
  token?: string;
  usuario?: { id: number; nombre: string; correo: string };
}

interface ProjectView {
  id: number;
  nombre: string;
  fecha_inicio: string;
  estado: string;
  responsable: string;
  monto: string;
  created_by: number;
}

const server = app.listen(0, "127.0.0.1");
await new Promise<void>((resolve, reject) => {
  server.once("listening", resolve);
  server.once("error", reject);
});

const { port } = server.address() as AddressInfo;
const baseUrl = "http://127.0.0.1:" + port;
const stamp = Date.now();
const emails = ["stage7-a-" + stamp + "@example.com", "stage7-b-" + stamp + "@example.com"];
const password = "proyectos1!";
const usersBefore = await prisma.usuario.count();
const projectsBefore = await prisma.proyecto.count();
const createdUserIds: number[] = [];
let testError: unknown;

async function api(method: string, path: string, token?: string, body?: unknown): Promise<Response> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  return fetch(baseUrl + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function json(response: Response): Promise<ProjectResponse> {
  return (await response.json()) as ProjectResponse;
}

async function registerAndLogin(email: string, name: string) {
  const registration = await api("POST", "/api/auth/register", undefined, {
    nombre: name,
    correo: email,
    clave: password,
  });
  assert.equal(registration.status, 201);
  const registered = await json(registration);
  assert.equal(typeof registered.usuario?.id, "number");
  createdUserIds.push(registered.usuario!.id);

  const login = await api("POST", "/api/auth/login", undefined, { correo: email, clave: password });
  assert.equal(login.status, 200);
  const loggedIn = await json(login);
  assert.equal(typeof loggedIn.token, "string");
  return { id: registered.usuario!.id, token: loggedIn.token! };
}

const firstProject = {
  nombre: "Proyecto Uno",
  fecha_inicio: "2026-08-14",
  estado: "Planificado",
  responsable: "Responsable Uno",
  monto: 150000,
};

try {
  const userA = await registerAndLogin(emails[0]!, "Usuario Proyectos A");
  const userB = await registerAndLogin(emails[1]!, "Usuario Proyectos B");

  for (const request of [
    api("GET", "/api/projects"),
    api("POST", "/api/projects", undefined, firstProject),
    api("GET", "/api/projects/1"),
    api("PUT", "/api/projects/1", undefined, firstProject),
    api("DELETE", "/api/projects/1"),
    api("GET", "/api/projects", "token-invalido"),
  ]) {
    const response = await request;
    assert.equal(response.status, 401);
    assert.deepEqual(await json(response), { error: "No autorizado." });
  }

  const createdResponse = await api("POST", "/api/projects", userA.token, {
    ...firstProject,
    created_by: userB.id,
    campo_extra: "ignorado",
  });
  assert.equal(createdResponse.status, 201);
  const created = (await json(createdResponse)).proyecto!;
  assert.equal(created.created_by, userA.id);
  assert.equal(created.fecha_inicio, firstProject.fecha_inicio);
  assert.equal(created.monto, "150000.00");
  assert.equal((created as unknown as Record<string, unknown>).campo_extra, undefined);

  const listAResponse = await api("GET", "/api/projects", userA.token);
  assert.equal(listAResponse.status, 200);
  assert.deepEqual((await json(listAResponse)).proyectos?.map((project) => project.id), [created.id]);

  const getAResponse = await api("GET", "/api/projects/" + created.id, userA.token);
  assert.equal(getAResponse.status, 200);
  assert.equal((await json(getAResponse)).proyecto?.id, created.id);

  for (const method of ["GET", "PUT", "DELETE"]) {
    const response = await api(method, "/api/projects/" + created.id, userB.token, method === "PUT" ? firstProject : undefined);
    assert.equal(response.status, 404);
    assert.deepEqual(await json(response), { error: "Proyecto no encontrado." });
  }

  const secondResponse = await api("POST", "/api/projects", userB.token, {
    ...firstProject,
    nombre: "Proyecto Dos",
    monto: "25.50",
  });
  assert.equal(secondResponse.status, 201);
  const second = (await json(secondResponse)).proyecto!;
  assert.equal(second.created_by, userB.id);
  assert.equal(second.monto, "25.50");

  const listB = await json(await api("GET", "/api/projects", userB.token));
  assert.deepEqual(listB.proyectos?.map((project) => project.id), [second.id]);

  const updatedResponse = await api("PUT", "/api/projects/" + created.id, userA.token, {
    nombre: "  Proyecto Actualizado  ",
    fecha_inicio: "2026-12-31",
    estado: "En curso",
    responsable: "Responsable Nuevo",
    monto: "99.9",
    created_by: userB.id,
  });
  assert.equal(updatedResponse.status, 200);
  const updated = (await json(updatedResponse)).proyecto!;
  assert.equal(updated.nombre, "Proyecto Actualizado");
  assert.equal(updated.fecha_inicio, "2026-12-31");
  assert.equal(updated.monto, "99.90");
  assert.equal(updated.created_by, userA.id);

  const invalidBodies: unknown[] = [
    null,
    [],
    {},
    { ...firstProject, nombre: "   " },
    { ...firstProject, nombre: "x".repeat(151) },
    { ...firstProject, fecha_inicio: "2026-02-30" },
    { ...firstProject, fecha_inicio: "14-08-2026" },
    { ...firstProject, estado: "x".repeat(51) },
    { ...firstProject, responsable: 42 },
    { ...firstProject, monto: -1 },
    { ...firstProject, monto: "1.234" },
    { ...firstProject, monto: "10000000000.00" },
    { ...firstProject, monto: {} },
  ];
  const projectCountBeforeValidation = await prisma.proyecto.count();
  for (const invalidBody of invalidBodies) {
    const response = await api("POST", "/api/projects", userA.token, invalidBody);
    assert.equal(response.status, 400);
    assert.equal(typeof (await json(response)).error, "string");
  }
  assert.equal(await prisma.proyecto.count(), projectCountBeforeValidation);

  for (const invalidId of ["abc", "0", "2147483648"]) {
    const response = await api("GET", "/api/projects/" + invalidId, userA.token);
    assert.equal(response.status, 400);
    assert.deepEqual(await json(response), { error: "El identificador del proyecto no es válido." });
  }

  const deleteA = await api("DELETE", "/api/projects/" + created.id, userA.token);
  assert.equal(deleteA.status, 204);
  assert.equal((await api("GET", "/api/projects/" + created.id, userA.token)).status, 404);

  const deleteB = await api("DELETE", "/api/projects/" + second.id, userB.token);
  assert.equal(deleteB.status, 204);
} catch (error: unknown) {
  testError = error;
} finally {
  if (createdUserIds.length > 0) {
    await prisma.proyecto.deleteMany({ where: { created_by: { in: createdUserIds } } });
  }
  await prisma.usuario.deleteMany({ where: { correo: { in: emails } } });

  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });

  if ((await prisma.usuario.count()) !== usersBefore && testError === undefined) {
    testError = new Error("La comprobación no restauró la cantidad inicial de usuarios.");
  }
  if ((await prisma.proyecto.count()) !== projectsBefore && testError === undefined) {
    testError = new Error("La comprobación no restauró la cantidad inicial de proyectos.");
  }
  await prisma.$disconnect();
}

if (testError !== undefined) throw testError;

console.log("CRUD protegido de proyectos verificado; datos de prueba eliminados.");

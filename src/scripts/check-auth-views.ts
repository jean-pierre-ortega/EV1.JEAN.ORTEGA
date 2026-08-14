import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";

import app from "../app.js";
import { prisma } from "../lib/prisma.js";

const server = app.listen(0, "127.0.0.1");
await new Promise<void>((resolve, reject) => {
  server.once("listening", resolve);
  server.once("error", reject);
});

const { port } = server.address() as AddressInfo;
const baseUrl = "http://127.0.0.1:" + port;
let testError: unknown;

async function expectText(path: string, contentType: string): Promise<string> {
  const response = await fetch(baseUrl + path);
  assert.equal(response.status, 200, path + " debe responder 200.");
  assert.match(response.headers.get("content-type") ?? "", new RegExp(contentType));
  return response.text();
}

try {
  const rootResponse = await fetch(baseUrl + "/", { redirect: "manual" });
  assert.equal(rootResponse.status, 302);
  assert.equal(rootResponse.headers.get("location"), "/login");

  const loginHtml = await expectText("/login", "text/html");
  assert.match(loginHtml, /id="loginForm"/);
  assert.match(loginHtml, /name="correo"/);
  assert.match(loginHtml, /name="clave"/);
  assert.match(loginHtml, /href="\/register"/);
  assert.match(loginHtml, /bootstrap@5\.3\.3/);
  assert.match(loginHtml, /src="\/auth\.js"/);

  const registerHtml = await expectText("/register", "text/html");
  assert.match(registerHtml, /id="registerForm"/);
  assert.match(registerHtml, /name="nombre"/);
  assert.match(registerHtml, /name="correo"/);
  assert.match(registerHtml, /name="clave"/);
  assert.match(registerHtml, /Mínimo 8 caracteres/);
  assert.match(registerHtml, /href="\/login"/);

  const styles = await expectText("/styles.css", "text/css");
  assert.match(styles, /\.auth-layout/);
  assert.match(styles, /@media \(max-width: 780px\)/);

  const script = await expectText("/auth.js", "javascript");
  assert.match(script, /\/api\/auth\/register/);
  assert.match(script, /\/api\/auth\/login/);
  assert.match(script, /sessionStorage\.setItem\("authToken"/);
  assert.match(script, /window\.location\.assign\("\/projects"\)/);
  assert.match(script, /TextEncoder/);

  const projectsHtml = await expectText("/projects", "text/html");
  assert.match(projectsHtml, /id="projectForm"/);
  assert.match(projectsHtml, /id="projectList"/);
  assert.match(projectsHtml, /name="fecha_inicio"/);
  assert.match(projectsHtml, /name="responsable"/);
  assert.match(projectsHtml, /name="monto"/);
  assert.match(projectsHtml, /src="\/projects\.js"/);

  const projectsScript = await expectText("/projects.js", "javascript");
  assert.match(projectsScript, /sessionStorage\.getItem\("authToken"\)/);
  assert.match(projectsScript, /Authorization: "Bearer " \+ token/);
  assert.match(projectsScript, /"\/api\/projects"/);
  assert.match(projectsScript, /method: "DELETE"/);
  assert.match(projectsScript, /const method = editingId \? "PUT" : "POST"/);
  assert.match(projectsScript, /sessionStorage\.removeItem\("authToken"\)/);
} catch (error: unknown) {
  testError = error;
} finally {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await prisma.$disconnect();
}

if (testError !== undefined) throw testError;

console.log("Vistas de autenticación y gestión de proyectos verificadas.");

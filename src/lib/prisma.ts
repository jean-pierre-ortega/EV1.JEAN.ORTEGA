import "dotenv/config";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`La variable de entorno ${name} es obligatoria.`);
  }

  return value;
}

const databasePort = Number(requiredEnvironmentVariable("DATABASE_PORT"));

if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
  throw new Error("La variable de entorno DATABASE_PORT debe ser un puerto válido.");
}

const adapter = new PrismaMariaDb({
  host: requiredEnvironmentVariable("DATABASE_HOST"),
  port: databasePort,
  user: requiredEnvironmentVariable("DATABASE_USER"),
  password: requiredEnvironmentVariable("DATABASE_PASSWORD"),
  database: requiredEnvironmentVariable("DATABASE_NAME"),
  connectionLimit: 5,
});

export const prisma = new PrismaClient({ adapter });

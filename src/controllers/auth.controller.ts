import bcrypt from "bcrypt";
import type { RequestHandler } from "express";

import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { validateRegistration } from "../validators/auth.validator.js";

const bcryptRounds = 12;

export const registerUser: RequestHandler = async (request, response) => {
  const validation = validateRegistration(request.body);

  if (!validation.valid) {
    response.status(400).json({
      error: "Los datos enviados no son válidos.",
      details: validation.errors,
    });
    return;
  }

  const { nombre, correo, clave } = validation.data;
  const existingUser = await prisma.usuario.findUnique({ where: { correo } });

  if (existingUser) {
    response.status(409).json({ error: "El correo ya está registrado." });
    return;
  }

  const hashedPassword = await bcrypt.hash(clave, bcryptRounds);

  try {
    const usuario = await prisma.usuario.create({
      data: { nombre, correo, clave: hashedPassword },
      select: { id: true, nombre: true, correo: true },
    });

    response.status(201).json({ usuario });
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      response.status(409).json({ error: "El correo ya está registrado." });
      return;
    }

    throw error;
  }
};

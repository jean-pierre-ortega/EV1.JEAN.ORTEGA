import bcrypt from "bcrypt";
import type { RequestHandler } from "express";

import { Prisma } from "../generated/prisma/client.js";
import { createAccessToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";
import {
  validateLogin,
  validateRegistration,
} from "../validators/auth.validator.js";

const bcryptRounds = 12;
const dummyPasswordHash = "$2b$12$fTYbPfldrZ4Z57tINAW45Of4CnCr5GiWks4REhtmmfX2d4EZlP6aS";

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

export const loginUser: RequestHandler = async (request, response) => {
  const validation = validateLogin(request.body);

  if (!validation.valid) {
    response.status(400).json({
      error: "Los datos enviados no son válidos.",
      details: validation.errors,
    });
    return;
  }

  const { correo, clave } = validation.data;
  const usuario = await prisma.usuario.findUnique({
    where: { correo },
    select: { id: true, nombre: true, correo: true, clave: true },
  });
  const passwordMatches = await bcrypt.compare(
    clave,
    usuario?.clave ?? dummyPasswordHash,
  );

  if (!usuario || !passwordMatches) {
    response.status(401).json({ error: "Credenciales incorrectas." });
    return;
  }

  const token = createAccessToken(usuario.id);

  response.status(200).json({
    token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
    },
  });
};

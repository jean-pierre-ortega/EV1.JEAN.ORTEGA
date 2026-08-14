import type { RequestHandler } from "express";

import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { parseProjectId, validateProject } from "../validators/project.validator.js";

interface ProjectRecord {
  id: number;
  nombre: string;
  fecha_inicio: Date;
  estado: string;
  responsable: string;
  monto: Prisma.Decimal;
  created_by: number;
}

function serializeProject(project: ProjectRecord) {
  return {
    id: project.id,
    nombre: project.nombre,
    fecha_inicio: project.fecha_inicio.toISOString().slice(0, 10),
    estado: project.estado,
    responsable: project.responsable,
    monto: project.monto.toFixed(2),
    created_by: project.created_by,
  };
}

function projectId(requestId: unknown, response: Parameters<RequestHandler>[1]): number | undefined {
  const id = typeof requestId === "string" ? parseProjectId(requestId) : undefined;
  if (id === undefined) {
    response.status(400).json({ error: "El identificador del proyecto no es válido." });
  }
  return id;
}

export const createProject: RequestHandler = async (request, response) => {
  const validation = validateProject(request.body);
  if (!validation.valid) {
    response.status(400).json({
      error: "Los datos enviados no son válidos.",
      details: validation.errors,
    });
    return;
  }

  const project = await prisma.proyecto.create({
    data: {
      ...validation.data,
      monto: new Prisma.Decimal(validation.data.monto),
      created_by: request.auth!.userId,
    },
  });
  response.status(201).json({ proyecto: serializeProject(project) });
};

export const listProjects: RequestHandler = async (request, response) => {
  const projects = await prisma.proyecto.findMany({
    where: { created_by: request.auth!.userId },
    orderBy: { id: "asc" },
  });
  response.status(200).json({ proyectos: projects.map(serializeProject) });
};

export const getProject: RequestHandler = async (request, response) => {
  const id = projectId(request.params.id, response);
  if (id === undefined) return;

  const project = await prisma.proyecto.findFirst({
    where: { id, created_by: request.auth!.userId },
  });
  if (!project) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }
  response.status(200).json({ proyecto: serializeProject(project) });
};

export const updateProject: RequestHandler = async (request, response) => {
  const id = projectId(request.params.id, response);
  if (id === undefined) return;

  const validation = validateProject(request.body);
  if (!validation.valid) {
    response.status(400).json({
      error: "Los datos enviados no son válidos.",
      details: validation.errors,
    });
    return;
  }

  const updated = await prisma.proyecto.updateMany({
    where: { id, created_by: request.auth!.userId },
    data: {
      ...validation.data,
      monto: new Prisma.Decimal(validation.data.monto),
    },
  });
  if (updated.count === 0) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }

  const project = await prisma.proyecto.findFirst({
    where: { id, created_by: request.auth!.userId },
  });
  if (!project) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }
  response.status(200).json({ proyecto: serializeProject(project) });
};

export const deleteProject: RequestHandler = async (request, response) => {
  const id = projectId(request.params.id, response);
  if (id === undefined) return;

  const deleted = await prisma.proyecto.deleteMany({
    where: { id, created_by: request.auth!.userId },
  });
  if (deleted.count === 0) {
    response.status(404).json({ error: "Proyecto no encontrado." });
    return;
  }
  response.status(204).send();
};

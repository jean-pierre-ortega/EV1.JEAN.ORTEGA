import "dotenv/config";

import { prisma } from "../lib/prisma.js";

async function checkDatabase(): Promise<void> {
  const [usuarios, proyectos] = await Promise.all([
    prisma.usuario.findMany(),
    prisma.proyecto.findMany(),
  ]);

  console.log(
    `Conexión Prisma correcta. Usuarios: ${usuarios.length}. Proyectos: ${proyectos.length}.`,
  );
}

checkDatabase()
  .catch((error: unknown) => {
    console.error("La comprobación de Prisma falló:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

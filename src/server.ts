import "dotenv/config";

import app from "./app.js";
import { prisma } from "./lib/prisma.js";

const defaultPort = 3000;
const port = Number(process.env.PORT ?? defaultPort);

async function startServer(): Promise<void> {
  await prisma.$connect();

  const server = app.listen(port, () => {
    console.log(`Servidor iniciado en http://localhost:${port}`);
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`Señal ${signal} recibida. Cerrando el servidor...`);
    server.close(() => {
      void prisma.$disconnect().finally(() => process.exit(0));
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

startServer().catch(async (error: unknown) => {
  console.error("No fue posible iniciar la aplicación:", error);
  await prisma.$disconnect();
  process.exit(1);
});

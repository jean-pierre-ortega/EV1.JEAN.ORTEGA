import app from "./app";

const defaultPort = 3000;
const port = Number(process.env.PORT ?? defaultPort);

app.listen(port, () => {
  console.log(`Servidor iniciado en http://localhost:${port}`);
});

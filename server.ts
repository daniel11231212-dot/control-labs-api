import 'dotenv/config';
import app from './src/app';

const port = Number(process.env.PORT ?? 3000);
const server = app.listen(port, () => {
  console.log(`Servidor ControlLabs corriendo en http://localhost:${port}`);
});

server.once('error', (error: NodeJS.ErrnoException) => {
  console.error('No se pudo iniciar el servidor:', error.code ?? error.name);
  process.exitCode = 1;
});

import 'dotenv/config';
import app from './src/app';
import { prisma } from './src/db/prisma';

const port = Number(process.env.PORT ?? 3000);

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Conexión a PostgreSQL establecida correctamente');

    const server = app.listen(port, () => {
      console.log(`Servidor ControlLabs corriendo en http://localhost:${port}`);
    });

    server.once('error', (error: NodeJS.ErrnoException) => {
      console.error('No se pudo iniciar el servidor:', error.code ?? error.name);
      process.exitCode = 1;
    });
  } catch (error) {
    console.error('Error al conectar con PostgreSQL:', error);
    process.exitCode = 1;
  }
};

startServer();
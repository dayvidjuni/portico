import mongoose from 'mongoose';
import { createApp } from './app.js';
import { port } from './config.js';
import { connectDatabase } from './db.js';

try {
  await connectDatabase();
  const server = createApp().listen(port, '127.0.0.1', () => {
    console.log(`Pórtico · MongoDB conectado · http://127.0.0.1:${port}`);
  });
  server.on('error', async (error) => {
    console.error(`No se pudo iniciar la API (puerto ${port}, ${error.code || error.name}).`);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => mongoose.disconnect()));
  }
} catch (error) {
  console.error(`No se pudo conectar con MongoDB (${error.name}). Verifica MONGODB_URI y el servidor.`);
  process.exitCode = 1;
}

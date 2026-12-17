import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Student, Employee } from './models.js';
import { paginatedList } from './pagination.js';
import { validateStudent } from '../shared/student.js';

function studentBody(req, res, next) {
  const { data, errors } = validateStudent(req.body);
  if (Object.keys(errors).length) {
    return res.status(422).json({ message: 'Revisa los campos del formulario.', errors });
  }
  req.student = data;
  next();
}

export function createApp() {
  const app = express();
  const api = express.Router();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  api.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  api.get('/salud', async (_req, res) => {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ status: 'sin conexión' });
    await mongoose.connection.db.command({ ping: 1 });
    res.json({ status: 'ok' });
  });

  api.get('/estudiantes', paginatedList(Student, ['nombre', 'carrera'], 5));
  api.get('/empleados', paginatedList(Employee, ['nombre', 'departamento'], 4));

  api.param('id', (_req, res, next, id) => {
    if (!mongoose.isObjectIdOrHexString(id)) return res.status(400).json({ message: 'El identificador no es válido.' });
    next();
  });

  api.post('/estudiantes', studentBody, async (req, res) => {
    const student = await Student.create(req.student);
    res.status(201).json(student);
  });

  api.put('/estudiantes/:id', studentBody, async (req, res) => {
    const student = await Student.findByIdAndUpdate(req.params.id, req.student, { returnDocument: 'after', runValidators: true });
    if (!student) return res.status(404).json({ message: 'El estudiante ya no está disponible.' });
    res.json(student);
  });

  api.delete('/estudiantes/:id', async (req, res) => {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'El estudiante ya no está disponible.' });
    res.sendStatus(204);
  });

  api.use((_req, res) => res.status(404).json({ message: 'La ruta solicitada no existe.' }));
  app.use('/api', api);

  const dist = fileURLToPath(new URL('../frontend/dist/', import.meta.url));
  if (existsSync(join(dist, 'index.html'))) {
    app.use(express.static(dist));
    app.get(['/estudiantes', '/empleados'], (_req, res) => res.sendFile('index.html', { root: dist }));
  }

  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'El cuerpo debe ser JSON válido.' });
    if (error.type === 'entity.too.large') return res.status(413).json({ message: 'La solicitud es demasiado grande.' });
    if (error.name === 'ValidationError') return res.status(422).json({ message: 'Los datos del estudiante no son válidos.' });
    console.error(`Error en la API (${error.name || 'desconocido'}).`);
    res.status(500).json({ message: 'No se pudo completar la operación. Inténtalo nuevamente.' });
  });

  return app;
}

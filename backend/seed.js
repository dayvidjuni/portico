import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from './db.js';
import { Student, Employee } from './models.js';
import estudiantes from './data/estudiantes.js';

const empleados = JSON.parse(await readFile(new URL('./data/empleados.json', import.meta.url), 'utf8'));

function insertMissing(Model, records, prefix) {
  return Model.bulkWrite(records.map((record, index) => ({
    updateOne: {
      filter: { _id: `${prefix}${String(index + 1).padStart(16, '0')}` },
      update: { $setOnInsert: record },
      upsert: true,
    },
  })), { ordered: false });
}

export async function seedDatabase() {
  const [students, employees] = await Promise.all([
    insertMissing(Student, estudiantes, 'a1000000'),
    insertMissing(Employee, empleados, 'e1000000'),
  ]);
  return { estudiantes: students.upsertedCount, empleados: employees.upsertedCount };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await connectDatabase();
    const added = await seedDatabase();
    console.log(`Carga completada. Insertados: ${added.estudiantes} estudiantes y ${added.empleados} empleados.`);
  } catch (error) {
    console.error(`La carga inicial falló (${error.name}). Verifica la conexión de MongoDB.`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

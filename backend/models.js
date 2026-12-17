import mongoose from 'mongoose';
import { studentFields } from '../shared/student.js';

const collation = { locale: 'es', strength: 2 };

const studentSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: studentFields.nombre.max },
  edad: { type: Number, required: true, min: studentFields.edad.min, max: studentFields.edad.max, validate: Number.isInteger },
  carrera: { type: String, required: true, trim: true, maxlength: studentFields.carrera.max },
}, { collection: 'estudiantes', versionKey: false });

const employeeSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  departamento: { type: String, required: true },
  sueldo: { type: Number, required: true },
}, { collection: 'empleados', versionKey: false });

for (const schema of [studentSchema, employeeSchema]) {
  schema.index({ nombre: 1, _id: 1 }, { collation });
}

export const Student = mongoose.model('Student', studentSchema);
export const Employee = mongoose.model('Employee', employeeSchema);
export { collation };

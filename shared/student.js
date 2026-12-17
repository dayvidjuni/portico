export const studentFields = {
  nombre: { label: 'Nombre completo', max: 100 },
  edad: { label: 'Edad', min: 1, max: 120 },
  carrera: { label: 'Carrera', max: 100 },
};

export function cleanText(value) {
  return typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
}

export function validateStudent(input) {
  const data = {
    nombre: cleanText(input?.nombre),
    edad: input?.edad,
    carrera: cleanText(input?.carrera),
  };
  const errors = {};
  for (const field of ['nombre', 'carrera']) {
    const { max } = studentFields[field];
    if (!data[field]) errors[field] = field === 'nombre' ? 'Ingresa el nombre completo.' : 'Ingresa la carrera.';
    else if (data[field].length > max) errors[field] = `Usa un máximo de ${max} caracteres.`;
  }

  const { min, max } = studentFields.edad;
  if (!Number.isInteger(data.edad) || data.edad < min || data.edad > max) {
    errors.edad = `Ingresa una edad entera entre ${min} y ${max}.`;
  }
  return { data, errors };
}

const carreras = [
  'Ingeniería de Sistemas', 'Arquitectura', 'Administración', 'Contabilidad',
  'Ingeniería Civil', 'Educación', 'Economía', 'Ingeniería Ambiental',
];

const nombres = [
  'Abril Salazar', 'Adrián Molina', 'Alejandra Quispe', 'Alonso Vargas', 'Andrea Ramos',
  'Antonella Rivas', 'Bruno Paredes', 'Camila Núñez', 'Carla Benavides', 'Daniel Huamán',
  'Elena Torres', 'Emilia Mendoza', 'Fabio Arias', 'Gabriela Flores', 'Hugo Palacios',
  'Irene Cáceres', 'Javier Castillo', 'Lucía Navarro', 'Manuel Cárdenas', 'Mariana Soto',
  'Mateo Quiroz', 'Nadia Medina', 'Nicolás Vera', 'Paula Rojas', 'Renato León',
  'Sara Aguilar', 'Sebastián Vega', 'Valeria Ochoa', 'Víctor Suárez', 'Ximena Campos',
];

export default nombres.map((nombre, index) => ({
  nombre,
  edad: 18 + (index * 5) % 9,
  carrera: carreras[index % carreras.length],
}));

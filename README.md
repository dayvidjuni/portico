# Pórtico

Directorio universitario con dos módulos. **Estudiantes** permite registrar, consultar, editar y eliminar registros. **Empleados** presenta 30 registros ordenados por nombre, con cuatro filas por página al iniciar. Ambos módulos usan búsqueda y paginación desde MongoDB.

## Ejecutar en Windows

Necesitas Node.js 22.12 o superior, npm y una instancia de MongoDB en ejecución. La configuración de ejemplo usa `127.0.0.1:27017`. [Instalación de MongoDB Community en Windows](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-windows/).

Abre PowerShell en la carpeta del proyecto y ejecuta estos comandos.

```powershell
npm.cmd ci
Copy-Item .env.example .env
npm.cmd run seed
npm.cmd run dev
```

Si ya tienes un archivo `.env`, úsalo directamente. Para conectarte a otra instancia de MongoDB, cambia `MONGODB_URI` en `.env` e indica el nombre de la base de datos. Abre `http://127.0.0.1:5173`. La API de desarrollo usa el puerto `3100` por defecto.

El comando `npm.cmd run seed` agrega 30 estudiantes ficticios y 30 empleados. Puedes repetirlo sin crear duplicados.

## Compilar y ejecutar

```powershell
npm.cmd run build
npm.cmd start
```

Abre `http://127.0.0.1:3100`. Express sirve la aplicación compilada y la API desde el mismo origen.

## Cómo exponer este proyecto

1. Registra un estudiante con nombre, edad y carrera. React valida los campos y Axios envía `POST /api/estudiantes`. Express valida los datos y Mongoose guarda el documento. La edición usa `PUT` y la eliminación confirmada usa `DELETE` con el identificador del estudiante.
2. En **Empleados**, abre la pestaña de red del navegador y pulsa **Siguiente**. Axios solicita `GET /api/empleados?q=&page=2&limit=4`. Express cuenta las coincidencias con `countDocuments()` y consulta la página con `skip(4).limit(4)`.
3. React recibe las filas y los metadatos `page`, `limit`, `total` y `totalPages`. La tabla se actualiza sin recargar la página.

# Savia – Backend

API REST de Savia para el Parcial 2 de Aplicaciones Híbridas (2026).

## Tecnologías

- Node.js y Express
- MongoDB
- JWT para autenticación
- bcryptjs para hash de contraseñas
- Helmet y express-rate-limit para protecciones HTTP básicas

## Requisitos

- Node.js
- pnpm
- MongoDB local o una instancia MongoDB accesible

## Configuración

1. Copiar `.env.example` como `.env`.
2. Completar `MONGODB_URI`, `DB_NAME` y `JWT_SECRET` con valores propios.
3. No compartir ni subir el archivo `.env` a repositorios públicos.
4. Instalar dependencias:

```bash
pnpm install
```

## Iniciar el servidor

```bash
pnpm start
```

La API queda disponible en `http://localhost:3333` (o en el puerto indicado en `PORT`).

## Organización

- `src/routes`: definición de endpoints.
- `src/controllers`: recepción de solicitudes y respuestas HTTP.
- `src/services`: reglas y validaciones de negocio.
- `src/api`: operaciones de acceso a MongoDB.
- `src/middlewares`: autenticación, autorización y manejo de errores.
- `src/config`: conexión e inicialización de la base de datos.

## Recursos principales

- `/api/auth`: registro e inicio de sesión.
- `/api/plants`: catálogo y administración de plantas.
- `/api/users`: usuarios y colecciones personales.
- `/api/clients`: módulo heredado disponible en la API.

El frontend React consume la API mediante el proxy configurado en Vite. Para usar la aplicación completa, iniciar también el frontend.

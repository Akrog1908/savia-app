
# Savia — Parcial 2 | Aplicaciones Híbridas 2026

Proyecto full stack con backend REST (Node.js + Express + MongoDB) y frontend (React + Vite).

## Estructura

- `backend/`: API REST, autenticación y lógica de negocio.
- `frontend-React/`: aplicación frontend desarrollada con React.

## Requisitos

- Node.js
- pnpm
- MongoDB local o una instancia MongoDB accesible

## Configuración del backend

1. Entrar en la carpeta `backend`.
2. Ejecutar `pnpm install`.
3. Copiar `.env.example` como `.env`.
4. Completar `MONGODB_URI`, `DB_NAME` y `JWT_SECRET` con los valores del entorno local.
5. Ejecutar `pnpm start`.

La API utiliza por defecto el puerto `3333`.

## Configuración del frontend

1. Abrir otra terminal.
2. Entrar en `frontend-React`.
3. Ejecutar `pnpm install`.
4. Ejecutar `pnpm dev`.

Vite mostrará la dirección local para abrir Savia en el navegador.

## Base de datos

El proyecto utiliza MongoDB mediante el driver nativo.

Colecciones principales:

- `users`: almacena los usuarios, sus datos y sus colecciones personales de plantas.
- `plants`: almacena las especies de la wiki de Savia.

Las plantas personales se guardan dentro del documento de cada usuario, en el campo `plants`, junto con su identificador y fecha de incorporación.

No se utiliza una colección intermedia para relacionar usuarios y plantas.

## Esquemas del backend

Los esquemas y validaciones están en `backend/src/schemas/`:

- `userSchema.js`
- `plantSchema.js`

Se implementan como módulos JavaScript compatibles con el driver nativo de MongoDB. No se incorpora Mongoose ni se cambia la arquitectura existente.

## Antes de entregar

- No compartir el archivo `.env` con credenciales reales en repositorios públicos.
- Entregar el/los `.env` por separado según la consigna docente.
- No incluir `node_modules` ni `.git` en el ZIP de entrega.

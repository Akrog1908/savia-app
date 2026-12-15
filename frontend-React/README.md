# Savia – Frontend React

Frontend React creado para integrarse con la API REST existente de Savia. Conserva la identidad visual oscura y verde del frontend original y reutiliza sus imágenes.

## Requisitos
- Node.js instalado
- pnpm (recomendado, el proyecto principal usa pnpm)
- Backend de Savia iniciado en `http://localhost:3333`

## Instalación
Desde esta carpeta `frontend`:

```bash
pnpm install
pnpm dev
```

Abrir `http://localhost:5173`.

El servidor de desarrollo de Vite reenvía `/api` a `http://localhost:3333`, por lo que no hace falta configurar CORS para desarrollo local.

## Compilar

```bash
pnpm build
pnpm preview
```

La salida de producción queda en `dist/`.

## Funcionalidades
- Catálogo público de plantas con búsqueda y filtro por categoría.
- Detalle de planta por slug.
- Registro e inicio de sesión mediante JWT.
- Context de autenticación y rutas protegidas.
- ABM de clientes.
- Asociación y desvinculación de plantas a clientes.
- Edición básica del perfil.

## Integración
La API se consume desde `src/api/api.js`. El token se guarda en `localStorage` y se envía como `Authorization: Bearer ...` en rutas protegidas.

El backend debe estar activo y MongoDB conectado antes de probar las funciones que consumen la API.

# Esquemas de datos de Savia

El backend utiliza el driver nativo de MongoDB. Para mantener esa arquitectura, los esquemas se implementan como módulos JavaScript de definición y validación, sin incorporar Mongoose.

## Ubicación

- `src/schemas/userSchema.js`: estructura y validaciones de usuarios y perfiles.
- `src/schemas/plantSchema.js`: estructura, campos permitidos y validaciones de plantas.
- `src/schemas/userPlantSchema.js`: estructura y validación de la relación entre usuarios y plantas.

## Uso

Los servicios importan las funciones de validación antes de guardar o modificar información:

- `authService.js` valida el registro con `validateRegistrationSchema`.
- `plantService.js` valida y normaliza plantas con `validatePlantSchema` y `normalizePlant`.
- `userService.js` valida perfiles y relaciones de colección.

Los esquemas no reemplazan los índices de MongoDB. La unicidad de `users.email` y de la combinación `userPlants.userId + userPlants.plantId` se mantiene mediante los índices creados en la base de datos.

## Entidades

### User
`name`, `email`, `passwordHash`, `role`, `photo`, `description`, `createdAt`.

### Plant
`common_name`, `scientific_name`, `slug`, `category`, `image`, `description`, `sun`, `water`.

### UserPlant
`userId`, `plantId`, `createdAt`. `userId` se guarda como ObjectId. `plantId` conserva el tipo de identificador existente en la colección `plants` (ObjectId o String).

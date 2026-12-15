
import express from "express";

import {
    getPlants,
    getPlant,
    getPlantBySlug,
    searchPlants,
    categories,
    postPlant,
    putPlant,
    deletePlant
} from "../controllers/plantController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";
import { validateMiddleware } from "../middlewares/validateMiddleware.js";

import { validatePlantSchema } from "../schemas/plantSchema.js";

const router = express.Router();

// CONSULTAS PÚBLICAS
router.get("/", getPlants);
router.get("/search", searchPlants);
router.get("/categories", categories);
router.get("/slug/:slug", getPlantBySlug);
router.get("/:id", getPlant);

// OPERACIONES EXCLUSIVAS DEL ADMINISTRADOR

// Crear planta: requiere todos los campos obligatorios.
router.post(
    "/",
    authMiddleware,
    adminMiddleware,
    validateMiddleware((body) => validatePlantSchema(body)),
    postPlant
);

// Modificar planta: permite enviar campos parciales.
router.put(
    "/:id",
    authMiddleware,
    adminMiddleware,
    validateMiddleware((body) => validatePlantSchema(body, true)),
    putPlant
);

// Eliminar planta.
router.delete(
    "/:id",
    authMiddleware,
    adminMiddleware,
    deletePlant
);

export default router;

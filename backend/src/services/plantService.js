
import {
    getPlants,
    getPlantById,
    createPlant,
    updatePlant,
    deletePlant
} from "../api/plantApi.js";

import { connectDB } from "../config/database.js";
import {
    validatePlantSchema,
    normalizePlant
} from "../schemas/plantSchema.js";

// LISTAR PLANTAS
export async function listPlants(filters = {}) {
    return await getPlants(filters);
}

// BUSCAR PLANTA POR ID
export async function findPlantById(id) {
    if (!id || typeof id !== "string") {
        return null;
    }

    return await getPlantById(id);
}

// CREAR PLANTA
export async function addPlant(plant) {
    const validationError = validatePlantSchema(plant);

    if (validationError) {
        const error = new Error(validationError);
        error.status = 400;
        throw error;
    }

    return await createPlant(normalizePlant(plant));
}

// MODIFICAR PLANTA
export async function editPlant(id, plant) {
    if (!id || typeof id !== "string") {
        return null;
    }

    const validationError = validatePlantSchema(plant, true);

    if (validationError) {
        const error = new Error(validationError);
        error.status = 400;
        throw error;
    }

    return await updatePlant(id, normalizePlant(plant));
}

// ELIMINAR PLANTA
export async function removePlant(id) {
    if (!id || typeof id !== "string") {
        return null;
    }

    return await deletePlant(id);
}

// OBTENER CATEGORÍAS
export async function getCategories() {
    const db = await connectDB();

    return await db.collection("plants").distinct("category");
}

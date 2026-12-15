
import {
    listPlants,
    findPlantById,
    addPlant,
    editPlant,
    removePlant,
    getCategories
} from "../services/plantService.js";

import { connectDB } from "../config/database.js";

// Escapar caracteres especiales de las búsquedas.
function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// LISTAR PLANTAS
export async function getPlants(req, res) {
    try {
        const plants = await listPlants({
            category: req.query.category,
            sun: req.query.sun,
            search: req.query.search
        });

        return res.json(plants);

    } catch (error) {
        console.error("Error al obtener plantas:", error);

        return res.status(500).json({
            error: "Error al obtener las plantas"
        });
    }
}

// BUSCAR PLANTA POR ID
export async function getPlant(req, res) {
    try {
        const plant = await findPlantById(req.params.id);

        if (!plant) {
            return res.status(404).json({
                error: "Planta no encontrada"
            });
        }

        return res.json(plant);

    } catch (error) {
        console.error("Error al buscar planta:", error);

        return res.status(500).json({
            error: "Error al obtener la planta"
        });
    }
}

// BUSCAR PLANTA POR SLUG
export async function getPlantBySlug(req, res) {
    try {
        const db = await connectDB();

        const plant = await db.collection("plants").findOne({
            slug: req.params.slug
        });

        if (!plant) {
            return res.status(404).json({
                error: "Planta no encontrada"
            });
        }

        return res.json(plant);

    } catch (error) {
        console.error("Error al buscar planta por slug:", error);

        return res.status(500).json({
            error: "Error al obtener la planta"
        });
    }
}

// BUSCAR PLANTAS
export async function searchPlants(req, res) {
    try {
        const query = req.query.q;

        if (typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                error: "Debes ingresar un término de búsqueda"
            });
        }

        const search = query.trim();

        if (search.length > 80) {
            return res.status(400).json({
                error: "El término de búsqueda es demasiado largo"
            });
        }

        const db = await connectDB();
        const searchRegex = escapeRegex(search);

        const plants = await db.collection("plants")
            .find({
                $or: [
                    {
                        common_name: {
                            $regex: searchRegex,
                            $options: "i"
                        }
                    },
                    {
                        scientific_name: {
                            $regex: searchRegex,
                            $options: "i"
                        }
                    }
                ]
            })
            .limit(20)
            .toArray();

        return res.json(plants);

    } catch (error) {
        console.error("Error al buscar plantas:", error);

        return res.status(500).json({
            error: "Error al realizar la búsqueda"
        });
    }
}

// OBTENER CATEGORÍAS
export async function categories(req, res) {
    try {
        const categories = await getCategories();

        return res.json(categories);

    } catch (error) {
        console.error("Error al obtener categorías:", error);

        return res.status(500).json({
            error: "Error al obtener las categorías"
        });
    }
}

// CREAR PLANTA
export async function postPlant(req, res) {
    try {
        const plant = await addPlant(req.body);

        return res.status(201).json(plant);

    } catch (error) {
        console.error("Error al crear planta:", error);

        if (error.status === 400) {
            return res.status(400).json({
                error: "Error de validación",
                details: error.message
            });
        }

        if (error.message?.includes("slug")) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Error al crear la planta"
        });
    }
}

// MODIFICAR PLANTA
export async function putPlant(req, res) {
    try {
        const plant = await editPlant(
            req.params.id,
            req.body
        );

        if (!plant) {
            return res.status(404).json({
                error: "Planta no encontrada"
            });
        }

        return res.json(plant);

    } catch (error) {
        console.error("Error al modificar planta:", error);

        if (error.status === 400) {
            return res.status(400).json({
                error: "Error de validación",
                details: error.message
            });
        }

        if (error.message?.includes("slug")) {
            return res.status(409).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Error al modificar la planta"
        });
    }
}

// ELIMINAR PLANTA
export async function deletePlant(req, res) {
    try {
        const result = await removePlant(req.params.id);

        if (!result || result.deletedCount === 0) {
            return res.status(404).json({
                error: "Planta no encontrada"
            });
        }

        return res.json({
            message: "Planta eliminada correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar planta:", error);

        return res.status(500).json({
            error: "Error al eliminar la planta"
        });
    }
}

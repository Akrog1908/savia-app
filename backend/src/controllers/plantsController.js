import { connectDB } from "../config/database.js";

import { listPlants } from "../services/plantService.js";

export async function getPlants(req, res) {
    try {

        const filters = {
            category: req.query.category,
            sun: req.query.sun,
            search: req.query.search
        };

        const plants = await listPlants(filters);

        res.json(plants);

    } catch (error) {

        console.error("Error al obtener plantas:", error);

        res.status(500).json({
            error: "No se pudieron obtener las plantas"
        });

    }
}

export async function getPlantBySlug(req, res) {
    try {
        const db = await connectDB();

        const plant = await db
            .collection("plants")
            .findOne({
                slug: req.params.slug
            });

        if (!plant) {
            return res.status(404).json({
                error: "Planta no encontrada"
            });
        }

        res.json(plant);

    } catch (error) {
        console.error("Error al buscar planta:", error);

        res.status(500).json({
            error: "Error al buscar la planta"
        });
    }
}

export async function searchPlants(req, res) {
    try {
        const db = await connectDB();

        const query = req.query.q;

        if (!query) {
            return res.status(400).json({
                error: "Debes ingresar un término de búsqueda"
            });
        }

        const plants = await db
            .collection("plants")
            .find({
                $or: [
                    {
                        common_name: {
                            $regex: query,
                            $options: "i"
                        }
                    },
                    {
                        scientific_name: {
                            $regex: query,
                            $options: "i"
                        }
                    }
                ]
            })
            .limit(20)
            .toArray();

        res.json({
            cantidad: plants.length,
            resultados: plants
        });

    } catch (error) {
        console.error("Error al buscar plantas:", error);

        res.status(500).json({
            error: "Error al realizar la búsqueda"
        });
    }
}

export async function getPlantsByCategory(req, res) {
    try {
        const db = await connectDB();

        const plants = await db
            .collection("plants")
            .find({
                category: req.params.category
            })
            .limit(50)
            .toArray();

        res.json({
            categoria: req.params.category,
            cantidad: plants.length,
            resultados: plants
        });

    } catch (error) {
        console.error("Error al buscar por categoría:", error);

        res.status(500).json({
            error: "Error al buscar plantas por categoría"
        });
    }
}

import { ObjectId } from "mongodb";
import { connectDB } from "../config/database.js";

// Escapar caracteres especiales de las búsquedas.
function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Generar identificadores compatibles.
function idsCompatibles(id) {
    const ids = [String(id)];

    if (ObjectId.isValid(id)) {
        ids.push(new ObjectId(id));
    }

    return ids;
}

// LISTAR PLANTAS
export async function getPlants(filters = {}) {
    const db = await connectDB();
    const query = {};

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.sun) {
        query.sun = filters.sun;
    }

    if (filters.search) {
        const search = escapeRegex(String(filters.search));

        query.$or = [
            {
                common_name: {
                    $regex: search,
                    $options: "i"
                }
            },
            {
                scientific_name: {
                    $regex: search,
                    $options: "i"
                }
            }
        ];
    }

    return await db.collection("plants")
        .find(query)
        .limit(100)
        .toArray();
}

// BUSCAR PLANTA POR ID
export async function getPlantById(id) {
    const db = await connectDB();

    return await db.collection("plants").findOne({
        _id: { $in: idsCompatibles(id) }
    });
}

// CREAR PLANTA
export async function createPlant(plant) {
    const db = await connectDB();

    const {
        _id,
        userId,
        clientId,
        createdAt,
        ...plantData
    } = plant;

    // Comprobar si el slug ya existe.
    const slugExistente = await db.collection("plants").findOne({
        slug: plantData.slug
    });

    if (slugExistente) {
        throw new Error("Ya existe una planta con ese slug");
    }

    const nuevaPlanta = {
        ...plantData,
        createdAt: new Date()
    };

    const result = await db.collection("plants").insertOne(nuevaPlanta);

    return await db.collection("plants").findOne({
        _id: result.insertedId
    });
}

// MODIFICAR PLANTA
export async function updatePlant(id, plant) {
    const db = await connectDB();

    const {
        _id,
        userId,
        clientId,
        createdAt,
        ...plantData
    } = plant;

    const filtro = {
        _id: { $in: idsCompatibles(id) }
    };

    // Comprobar que no exista otra planta con el mismo slug.
    const slugExistente = await db.collection("plants").findOne({
        slug: plantData.slug,
        _id: { $nin: idsCompatibles(id) }
    });

    if (slugExistente) {
        throw new Error("Ya existe otra planta con ese slug");
    }

    const result = await db.collection("plants").updateOne(
        filtro,
        { $set: plantData }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    return await db.collection("plants").findOne(filtro);
}


 // ELIMINAR PLANTA Y SUS REFERENCIAS EN LOS USUARIOS
export async function deletePlant(id) {
    const db = await connectDB();

    const filtro = {
        _id: { $in: idsCompatibles(id) }
    };

    const planta = await db.collection("plants").findOne(filtro);

    if (!planta) {
        return {
            deletedCount: 0
        };
    }

    // Eliminar la referencia de la planta en todos los usuarios.
    await db.collection("users").updateMany(
        {
            "plants.plantId": planta._id
        },
        {
            $pull: {
                plants: {
                    plantId: planta._id
                }
            }
        }
    );

    // Eliminar la planta del catálogo.
    return await db.collection("plants").deleteOne({
        _id: planta._id
    });
}

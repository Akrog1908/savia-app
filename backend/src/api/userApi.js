
import { ObjectId } from "mongodb";
import { connectDB } from "../config/database.js";

const USER_PUBLIC_FIELDS = {
    passwordHash: 0
};

// Buscar una planta por ID, compatible con IDs String y ObjectId.
async function findPlantById(db, plantId) {
    if (!plantId) return null;

    let plant = await db.collection("plants").findOne({
        _id: String(plantId)
    });

    if (!plant && ObjectId.isValid(String(plantId))) {
        plant = await db.collection("plants").findOne({
            _id: new ObjectId(String(plantId))
        });
    }

    return plant;
}

// Listar usuarios.
export async function getUsers() {
    const db = await connectDB();

    return await db.collection("users")
        .find({}, { projection: USER_PUBLIC_FIELDS })
        .toArray();
}

// Buscar usuario por ID.
export async function getUserById(id) {
    const db = await connectDB();

    return await db.collection("users").findOne(
        { _id: id },
        { projection: USER_PUBLIC_FIELDS }
    );
}

// Crear usuario.
export async function createUser(user) {
    const db = await connectDB();

    const result = await db.collection("users")
        .insertOne(user);

    return await getUserById(result.insertedId);
}

// Modificar usuario.
export async function updateUser(id, user) {
    const db = await connectDB();

    await db.collection("users").updateOne(
        { _id: id },
        { $set: user }
    );

    return await getUserById(id);
}

// Cambiar rol de usuario.
export async function updateUserRole(id, role) {
    const db = await connectDB();

    await db.collection("users").updateOne(
        { _id: id },
        { $set: { role } }
    );

    return await getUserById(id);
}

// Eliminar usuario.
export async function deleteUser(id) {
    const db = await connectDB();

    if (!ObjectId.isValid(id)) {
        return { deletedCount: 0 };
    }

    return await db.collection("users").deleteOne({
        _id: new ObjectId(id)
    });
}

// Consultar plantas de un usuario.
export async function getUserPlants(userId) {
    const db = await connectDB();

    const user = await db.collection("users").findOne({
        _id: userId
    });

    if (!user || !Array.isArray(user.plants)) {
        return [];
    }

    if (user.plants.length === 0) {
        return [];
    }

    const plantIds = user.plants.flatMap(relation => {
        const id = String(relation.plantId);
        const ids = [id];

        if (ObjectId.isValid(id)) {
            ids.push(new ObjectId(id));
        }

        return ids;
    });

    const plants = await db.collection("plants")
        .find({
            _id: { $in: plantIds }
        })
        .toArray();

    return plants.map(plant => {
        const relation = user.plants.find(
            item => String(item.plantId) === String(plant._id)
        );

        return {
            ...plant,
            addedAt: relation?.createdAt
        };
    });
}

// Agregar una planta a la colección de un usuario.
export async function addPlantToUser(userId, plantId) {
    const db = await connectDB();

    const user = await db.collection("users").findOne({
        _id: userId
    });

    const plant = await findPlantById(db, plantId);

    if (!user || !plant) {
        return null;
    }

    const userPlants = Array.isArray(user.plants)
        ? user.plants
        : [];

    const alreadyExists = userPlants.some(
        relation => String(relation.plantId) === String(plant._id)
    );

    if (alreadyExists) {
        return {
            alreadyExists: true
        };
    }

    const relation = {
        plantId: plant._id,
        createdAt: new Date()
    };

    const result = await db.collection("users").updateOne(
        {
            _id: userId,
            "plants.plantId": { $ne: plant._id }
        },
        {
            $push: {
                plants: relation
            }
        }
    );

    if (result.modifiedCount === 0) {
        return {
            alreadyExists: true
        };
    }

    return relation;
}

// Quitar una planta de la colección de un usuario.
export async function removePlantFromUser(userId, plantId) {
    const db = await connectDB();

    const plant = await findPlantById(db, plantId);

    if (!plant) {
        return { deletedCount: 0 };
    }

    return await db.collection("users").updateOne(
        { _id: userId },
        {
            $pull: {
                plants: {
                    plantId: plant._id
                }
            }
        }
    );
}

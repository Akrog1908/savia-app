
import { ObjectId } from "mongodb";
import { connectDB } from "../config/database.js";

function idsCompatibles(id) {
    const ids = [id];

    if (ObjectId.isValid(id)) {
        ids.push(new ObjectId(id));
    }

    return ids;
}

// Obtener clientes propios o todos si es administrador.
export async function getClients(userId, isAdmin = false) {
    const db = await connectDB();

    const filtro = isAdmin
        ? {}
        : { userId: new ObjectId(userId) };

    return await db.collection("clients")
        .find(filtro)
        .limit(100)
        .toArray();
}

// Obtener un cliente propio o cualquiera si es administrador.
export async function getClientById(id, userId, isAdmin = false) {
    const db = await connectDB();

    const filtro = isAdmin
        ? { _id: id }
        : {
            _id: id,
            userId: new ObjectId(userId)
        };

    return await db.collection("clients").findOne(filtro);
}

// Crear cliente asociado al usuario autenticado.
export async function createClient(client, userId) {
    const db = await connectDB();

    if (!ObjectId.isValid(userId)) {
        throw new Error("ID de usuario inválido");
    }

    const nuevoCliente = {
        name: client.name || "Cliente sin nombre",
        description: client.description || "",
        img: client.img || "",
        userId: new ObjectId(userId),
        createdAt: new Date()
    };

    const result = await db.collection("clients").insertOne(nuevoCliente);

    return await db.collection("clients").findOne({
        _id: result.insertedId
    });
}

// Modificar cliente propio o cualquiera si es administrador.
export async function updateClient(id, client, userId, isAdmin = false) {
    const db = await connectDB();

    const cambios = {};

    if (client.name !== undefined) cambios.name = client.name;
    if (client.description !== undefined) cambios.description = client.description;
    if (client.img !== undefined) cambios.img = client.img;

    const filtro = isAdmin
        ? { _id: id }
        : {
            _id: id,
            userId: new ObjectId(userId)
        };

    const result = await db.collection("clients").updateOne(
        filtro,
        { $set: cambios }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    return await db.collection("clients").findOne(filtro);
}

// Eliminar cliente propio o cualquiera si es administrador.
export async function deleteClient(id, userId, isAdmin = false) {
    const db = await connectDB();

    const filtro = isAdmin
        ? { _id: id }
        : {
            _id: id,
            userId: new ObjectId(userId)
        };

    return await db.collection("clients").deleteOne(filtro);
}

// Obtener plantas asociadas a un cliente.
export async function getClientPlants(clientId) {
    const db = await connectDB();
    const ids = idsCompatibles(clientId);

    return await db.collection("plants")
        .find({
            clientId: { $in: ids }
        })
        .toArray();
}

// Obtener plantas que todavía no tienen cliente.
export async function getUnassignedPlants() {
    const db = await connectDB();

    return await db.collection("plants")
        .find({
            $or: [
                { clientId: { $exists: false } },
                { clientId: null },
                { clientId: "" }
            ]
        })
        .limit(100)
        .toArray();
}

// Asociar una planta solamente si todavía no tiene cliente.



export async function assignPlantToClient(plantId, clientId) {
    const db = await connectDB();

    if (!ObjectId.isValid(clientId)) {
        return null;
    }

    const clientObjectId = new ObjectId(clientId);

    const result = await db.collection("plants").updateOne(
        {
            _id: String(plantId),
            $or: [
                { clientId: { $exists: false } },
                { clientId: null },
                { clientId: "" }
            ]
        },
        {
            $set: {
                clientId: clientObjectId
            }
        }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    return await db.collection("plants").findOne({
        _id: String(plantId)
    });
}



// Quitar una planta únicamente del cliente indicado.
export async function unassignPlantFromClient(plantId, clientId) {
    const db = await connectDB();

    if (!ObjectId.isValid(clientId)) {
        return null;
    }

    const clientObjectId = new ObjectId(clientId);

    const result = await db.collection("plants").updateOne(
        {
            _id: String(plantId),
            clientId: clientObjectId
        },
        {
            $unset: {
                clientId: ""
            }
        }
    );

    if (result.matchedCount === 0) {
        return null;
    }

    return await db.collection("plants").findOne({
        _id: String(plantId)
    });
}
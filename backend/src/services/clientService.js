
import { ObjectId } from "mongodb";

import {
    getClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
    getClientPlants,
    getUnassignedPlants,
    assignPlantToClient,
    unassignPlantFromClient
} from "../api/clientApi.js";

// Obtener clientes propios o todos si es administrador.
export async function listClients(userId, isAdmin = false) {
    if (!isAdmin && !ObjectId.isValid(userId)) {
        return null;
    }

    return await getClients(userId, isAdmin);
}

// Buscar un cliente comprobando su propietario.
export async function findClientById(id, userId, isAdmin = false) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    if (!isAdmin && !ObjectId.isValid(userId)) {
        return null;
    }

    return await getClientById(
        new ObjectId(id),
        userId,
        isAdmin
    );
}

// Crear un cliente asociado al usuario.
export async function addClient(client, userId) {
    if (!ObjectId.isValid(userId)) {
        return null;
    }

    return await createClient(client, userId);
}

// Modificar un cliente propio o cualquiera si es administrador.
export async function editClient(id, client, userId, isAdmin = false) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    if (!isAdmin && !ObjectId.isValid(userId)) {
        return null;
    }

    const cambios = {
        name: client.name,
        description: client.description,
        img: client.img
    };

    return await updateClient(
        new ObjectId(id),
        cambios,
        userId,
        isAdmin
    );
}

// Eliminar un cliente propio o cualquiera si es administrador.
export async function removeClient(id, userId, isAdmin = false) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    if (!isAdmin && !ObjectId.isValid(userId)) {
        return null;
    }

    return await deleteClient(
        new ObjectId(id),
        userId,
        isAdmin
    );
}

// Obtener las plantas de un cliente.
export async function listClientPlants(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    return await getClientPlants(new ObjectId(id));
}

// Obtener plantas sin asignar.
export async function listUnassignedPlants() {
    return await getUnassignedPlants();
}

// Asociar una planta a un cliente.
export async function assignPlant(id, clientId) {
    if (!id || !ObjectId.isValid(clientId)) {
        return null;
    }

    return await assignPlantToClient(
        String(id),
        new ObjectId(clientId)
    );
}

// Quitar una planta únicamente del cliente indicado.
export async function unassignPlant(id, clientId) {
    if (!id || !ObjectId.isValid(clientId)) {
        return null;
    }

    return await unassignPlantFromClient(
        String(id),
        new ObjectId(clientId)
    );
}

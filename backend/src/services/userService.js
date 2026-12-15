import { ObjectId } from "mongodb";

import { validateUserProfileSchema } from "../schemas/userSchema.js";

import {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    updateUserRole,
    deleteUser,
    getUserPlants,
    addPlantToUser,
    removePlantFromUser
} from "../api/userApi.js";

// Listar usuarios.
export async function listUsers() {
    return await getUsers();
}

// Buscar usuario por ID.
export async function findUserById(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    return await getUserById(new ObjectId(id));
}

// Crear usuario.
export async function addUser(user) {
    return await createUser(user);
}

// Modificar perfil.
export async function editUser(id, user) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    // VALIDAR ANTES DE MODIFICAR
    const validationError = validateUserProfileSchema(user);

    if (validationError) {
        const error = new Error(validationError);
        error.status = 400;
        throw error;
    }

    // ACTUALIZAR SOLAMENTE SI PASÓ LA VALIDACIÓN
    return await updateUser(
        new ObjectId(id),
        user
    );
}

// Cambiar rol de usuario.
export async function changeUserRole(id, role) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    if (!["user", "admin"].includes(role)) {
        return null;
    }

    return await updateUserRole(
        new ObjectId(id),
        role
    );
}

// Eliminar usuario.
export async function removeUser(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    return await deleteUser(new ObjectId(id));
}

// Consultar colección personal.
export async function listUserPlants(id) {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    return await getUserPlants(new ObjectId(id));
}

// Agregar una planta a la colección.
export async function addUserPlant(userId, plantId) {
    if (!ObjectId.isValid(userId) || !plantId) {
        return null;
    }

    return await addPlantToUser(
        new ObjectId(userId),
        plantId
    );
}

// Quitar una planta de la colección.
export async function removeUserPlant(userId, plantId) {
    if (!ObjectId.isValid(userId) || !plantId) {
        return null;
    }

    return await removePlantFromUser(
        new ObjectId(userId),
        plantId
    );
}

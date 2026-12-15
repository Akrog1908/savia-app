
import {
    listUsers,
    findUserById,
    editUser,
    changeUserRole,
    removeUser,
    listUserPlants,
    addUserPlant,
    removeUserPlant
} from "../services/userService.js";

// Elimina información sensible antes de responder.
function sanitizeUser(user) {
    if (!user) return null;

    const {
        passwordHash,
        ...safeUser
    } = user;

    return safeUser;
}

// Obtener todos los usuarios (administrador).
export async function getUsers(req, res) {
    try {
        const users = await listUsers();

        return res.json(users.map(sanitizeUser));
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al obtener los usuarios"
        });
    }
}

// Obtener un usuario.
export async function getUser(req, res) {
    try {
        const user = await findUserById(req.params.id);

        if (!user) {
            return res.status(404).json({
                error: "Usuario no encontrado"
            });
        }

        return res.json(sanitizeUser(user));
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al obtener el usuario"
        });
    }
}

// Modificar perfil.

export async function putUser(req, res) {
    try {
        const profileData = {
            name: req.body.name,
            description: req.body.description
        };

        // Si se seleccionó una foto nueva, guardamos su ruta.
        if (req.file) {
            profileData.photo = `/images/profiles/${req.file.filename}`;
        }

        const user = await editUser(
            req.params.id,
            profileData
        );

        if (!user) {
            return res.status(404).json({
                error: "Usuario no encontrado"
            });
        }

        return res.json(sanitizeUser(user));
    } catch (error) {
        console.error(error);

        return res.status(error.status || 500).json({
            error: error.status === 400
                ? "Error de validación"
                : "Error al modificar el usuario",
            details: error.message
        });
    }
}


// Cambiar rol de usuario (administrador).
export async function putUserRole(req, res) {
    try {
        const { role } = req.body || {};

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                error: "El rol debe ser user o admin"
            });
        }

        if (req.user.id === req.params.id) {
            return res.status(403).json({
                error: "No podés modificar tu propio rol"
            });
        }

        const user = await changeUserRole(
            req.params.id,
            role
        );

        if (!user) {
            return res.status(404).json({
                error: "Usuario no encontrado o ID inválido"
            });
        }

        return res.json({
            message: "Rol actualizado correctamente",
            user: sanitizeUser(user)
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al cambiar el rol del usuario"
        });
    }
}

// Eliminar usuario (administrador).
export async function deleteUser(req, res) {
    try {
        const result = await removeUser(req.params.id);

        if (!result || result.deletedCount === 0) {
            return res.status(404).json({
                error: "Usuario no encontrado"
            });
        }

        return res.json({
            message: "Usuario eliminado correctamente"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al eliminar el usuario"
        });
    }
}

// Consultar las plantas de un usuario.
export async function getUserPlants(req, res) {
    try {
        const plants = await listUserPlants(req.params.id);

        if (plants === null) {
            return res.status(400).json({
                error: "ID de usuario inválido"
            });
        }

        return res.json(plants);
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al obtener las plantas del usuario"
        });
    }
}

// Agregar una planta a la colección del usuario autenticado.
export async function postUserPlant(req, res) {
    try {
        const { plantId } = req.body || {};

        if (!plantId) {
            return res.status(400).json({
                error: "Se requiere el ID de la planta"
            });
        }

        const result = await addUserPlant(
            req.user.id,
            plantId
        );

        if (!result) {
            return res.status(404).json({
                error: "Usuario o planta no encontrados"
            });
        }

        if (result.alreadyExists) {
            return res.status(409).json({
                error: "Esta planta ya está en tu colección"
            });
        }

        return res.status(201).json({
            message: "Planta agregada a tu colección",
            relation: result
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al agregar la planta a tu colección"
        });
    }
}

// Quitar una planta de la colección del usuario autenticado.
export async function deleteUserPlant(req, res) {
    try {
        const result = await removeUserPlant(
            req.user.id,
            req.params.plantId
        );

        if (!result || result.deletedCount === 0) {
            return res.status(404).json({
                error: "La planta no está en tu colección"
            });
        }

        return res.json({
            message: "Planta eliminada de tu colección"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al quitar la planta de tu colección"
        });
    }
}

 // Quitar una planta de la colección de otro usuario (administrador).
export async function deleteUserPlantFromUser(req, res) {
    try {
        const result = await removeUserPlant(
            req.params.id,
            req.params.plantId
        );

        if (!result || result.deletedCount === 0) {
            return res.status(404).json({
                error: "La planta no está en la colección de este usuario"
            });
        }

        return res.json({
            message: "Planta quitada de la colección correctamente"
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Error al quitar la planta de la colección"
        });
    }
}


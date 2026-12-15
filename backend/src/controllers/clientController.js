
import {
    listClients,
    findClientById,
    addClient,
    editClient,
    removeClient,
    listClientPlants,
    listUnassignedPlants,
    assignPlant,
    unassignPlant
} from "../services/clientService.js";

function esAdmin(req) {
    return req.user?.role === "admin";
}

// Obtener clientes.
export async function getClients(req, res) {
    try {
        const clients = await listClients(
            req.user.id,
            esAdmin(req)
        );

        res.json(clients);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener los clientes"
        });
    }
}

// Obtener un cliente.
export async function getClient(req, res) {
    try {
        const client = await findClientById(
            req.params.id,
            req.user.id,
            esAdmin(req)
        );

        if (!client) {
            return res.status(404).json({
                error: "Cliente no encontrado"
            });
        }

        res.json(client);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener el cliente"
        });
    }
}

// Crear cliente.
export async function postClient(req, res) {
    try {
        if (!req.body.name || !req.body.description || !req.body.img) {
            return res.status(400).json({
                error: "El cliente requiere nombre, descripción e imagen"
            });
        }

        const client = await addClient(
            req.body,
            req.user.id
        );

        if (!client) {
            return res.status(400).json({
                error: "No se pudo crear el cliente"
            });
        }

        res.status(201).json(client);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al crear el cliente"
        });
    }
}

// Modificar cliente.
export async function putClient(req, res) {
    try {
        const client = await editClient(
            req.params.id,
            req.body,
            req.user.id,
            esAdmin(req)
        );

        if (!client) {
            return res.status(404).json({
                error: "Cliente no encontrado"
            });
        }

        res.json(client);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al modificar el cliente"
        });
    }
}

// Eliminar cliente.
export async function deleteClient(req, res) {
    try {
        const result = await removeClient(
            req.params.id,
            req.user.id,
            esAdmin(req)
        );

        if (!result || result.deletedCount === 0) {
            return res.status(404).json({
                error: "Cliente no encontrado"
            });
        }

        res.json({
            message: "Cliente eliminado correctamente"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al eliminar el cliente"
        });
    }
}

// Obtener plantas de un cliente.
export async function getClientPlants(req, res) {
    try {
        const client = await findClientById(
            req.params.id,
            req.user.id,
            esAdmin(req)
        );

        if (!client) {
            return res.status(404).json({
                error: "Cliente no encontrado"
            });
        }

        const plants = await listClientPlants(req.params.id);

        if (plants === null) {
            return res.status(400).json({
                error: "ID de cliente inválido"
            });
        }

        res.json(plants);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener las plantas del cliente"
        });
    }
}

// Obtener plantas sin asignar.
export async function getUnassignedPlants(req, res) {
    try {
        const plants = await listUnassignedPlants();
        res.json(plants);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener plantas sin cliente"
        });
    }
}

// Asociar una planta a un cliente.
export async function putClientPlant(req, res) {
    try {
        const client = await findClientById(
            req.params.id,
            req.user.id,
            esAdmin(req)
        );

        if (!client) {
            return res.status(404).json({
                error: "Cliente no encontrado"
            });
        }

        const plant = await assignPlant(
            req.params.plantId,
            req.params.id
        );

        if (!plant) {
            return res.status(409).json({
                error: "La planta no existe o ya está asignada a otro cliente"
            });
        }

        res.json(plant);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al asociar la planta"
        });
    }
}

// Quitar una planta de un cliente.
export async function deleteClientPlant(req, res) {
    try {
        const client = await findClientById(
            req.params.id,
            req.user.id,
            esAdmin(req)
        );

        if (!client) {
            return res.status(404).json({
                error: "Cliente no encontrado"
            });
        }

        const plant = await unassignPlant(
            req.params.plantId,
            req.params.id
        );

        if (!plant) {
            return res.status(404).json({
                error: "La planta no pertenece a este cliente o no existe"
            });
        }

        res.json({
            message: "Planta desvinculada correctamente",
            plant
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al quitar la planta del cliente"
        });
    }
}

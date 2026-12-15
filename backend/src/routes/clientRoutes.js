
import express from "express";

import {
    getClients,
    getClient,
    postClient,
    putClient,
    deleteClient,
    getClientPlants,
    getUnassignedPlants,
    putClientPlant,
    deleteClientPlant
} from "../controllers/clientController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";

const router = express.Router();

// Todas las rutas requieren autenticación.
router.use(authMiddleware);

// Consultar todos los clientes propios.
// El controlador debe filtrar por userId.
router.get("/", getClients);

// Consultar plantas sin cliente: solo administrador.
router.get(
    "/plants/unassigned",
    adminMiddleware,
    getUnassignedPlants
);

// Consultar plantas de un cliente.
// El controlador debe comprobar la propiedad del cliente.
router.get("/:id/plants", getClientPlants);

// Asociar una planta a un cliente.
// El controlador debe comprobar la propiedad del cliente.
router.put("/:id/plants/:plantId", putClientPlant);

// Quitar una planta de un cliente.
// El controlador debe comprobar la propiedad del cliente.
router.delete("/:id/plants/:plantId", deleteClientPlant);

// Consultar un cliente propio o cualquiera como administrador.
router.get("/:id", getClient);

// Crear un cliente asociado al usuario autenticado.
router.post("/", postClient);

// Modificar un cliente propio o cualquiera como administrador.
router.put("/:id", putClient);

// Eliminar un cliente propio o cualquiera como administrador.
router.delete("/:id", deleteClient);

export default router;

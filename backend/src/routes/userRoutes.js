
import express from "express";

import {
    getUsers,
    getUser,
    putUser,
    putUserRole,
    deleteUser,
    getUserPlants,
    postUserPlant,
    deleteUserPlant,
    deleteUserPlantFromUser
} from "../controllers/userController.js";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";
import { ownerOrAdmin } from "../middlewares/ownerOrAdmin.js";
import { uploadProfilePhoto } from "../middlewares/profileUpload.js";

const router = express.Router();

// Todas las rutas requieren autenticación.
router.use(authMiddleware);

// ----------------------------------
// COLECCIÓN PERSONAL
// ----------------------------------

router.post("/me/plants", postUserPlant);

router.delete("/me/plants/:plantId", deleteUserPlant);

// ----------------------------------
// USUARIOS
// ----------------------------------

router.get("/", adminMiddleware, getUsers);

router.patch("/:id/role", adminMiddleware, putUserRole);

router.get("/:id", ownerOrAdmin, getUser);

router.get("/:id/plants", ownerOrAdmin, getUserPlants);

// Quitar una planta de la colección de otro usuario: solo administrador.
router.delete("/:id/plants/:plantId", adminMiddleware, deleteUserPlantFromUser);

// Actualizar perfil y permitir subir una foto.
router.put(
    "/:id",
    ownerOrAdmin,
    uploadProfilePhoto.single("photo"),
    putUser
);

router.delete("/:id", adminMiddleware, deleteUser);

export default router;


import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { connectDB } from "../config/database.js";

export async function authMiddleware(req, res, next) {
    try {
        // Comprobar que exista la clave JWT.
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET no está configurado");

            return res.status(500).json({
                error: "Error de configuración del servidor"
            });
        }

        // Obtener el encabezado de autorización.
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "No se proporcionó un token de autenticación"
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                error: "Token de autenticación inválido"
            });
        }

        // Verificar el token.
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Validar el ID del usuario.
        if (!decoded.id || !ObjectId.isValid(decoded.id)) {
            return res.status(401).json({
                error: "Identificación de usuario inválida"
            });
        }

        // Consultar el usuario actual en MongoDB.
        const db = await connectDB();

        const currentUser = await db.collection("users").findOne(
            {
                _id: new ObjectId(decoded.id)
            },
            {
                projection: {
                    passwordHash: 0
                }
            }
        );

        // Comprobar que el usuario siga existiendo.
        if (!currentUser) {
            return res.status(401).json({
                error: "La cuenta ya no existe"
            });
        }

        // Utilizar los datos actuales de la base de datos.
        req.user = {
            id: currentUser._id.toString(),
            email: currentUser.email,
            role: currentUser.role || "user"
        };

        return next();

    } catch (error) {
        // Errores relacionados con JWT.
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                error: "Token inválido o expirado"
            });
        }

        console.error("Error en authMiddleware:", error);

        return res.status(500).json({
            error: "Error al verificar la autenticación"
        });
    }
}

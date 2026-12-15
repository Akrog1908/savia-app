
import {
    registerUser,
    loginUser
} from "../services/authService.js";

// REGISTRO
export async function register(req, res) {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                error: "Se requiere enviar los datos en formato JSON"
            });
        }

        const user = await registerUser(req.body);

        return res.status(201).json({
            message: "Usuario registrado correctamente",
            user
        });

    } catch (error) {
        console.error("Error en registro:", error);

        if (error.message === "El correo electrónico ya está registrado") {
            return res.status(409).json({
                error: error.message
            });
        }

        if (error.status === 400) {
            return res.status(400).json({
                error: "Error de validación",
                details: [error.message]
            });
        }

        return res.status(500).json({
            error: "Error al registrar el usuario"
        });
    }
}

// LOGIN
export async function login(req, res) {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({
                error: "Se requiere enviar los datos en formato JSON"
            });
        }

        const { email, password } = req.body;

        const result = await loginUser(email, password);

        return res.status(200).json({
            message: "Inicio de sesión exitoso",
            ...result
        });

    } catch (error) {
        console.error("Error en login:", error);

        if (
            error.message === "Email y contraseña son obligatorios" ||
            error.message === "Credenciales incorrectas"
        ) {
            return res.status(401).json({
                error: error.message
            });
        }

        return res.status(500).json({
            error: "Error al iniciar sesión"
        });
    }
}

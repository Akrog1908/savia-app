
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

import plantRoutes from "./routes/plantRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import clientRoutes from "./routes/clientRoutes.js";
import authRoutes from "./routes/authRoutes.js";

import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import { initializeDatabase } from "./config/database.js";

import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// SEGURIDAD HTTP
app.use(helmet());

// CORS: permitir el acceso desde el frontend
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

// MIDDLEWARES
app.use(express.json({ limit: "10kb" }));

// ARCHIVOS PÚBLICOS
app.use(express.static(path.join(__dirname, "../public")));

// LIMITADOR DE AUTENTICACIÓN
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Demasiados intentos. Intentá nuevamente en 15 minutos."
    }
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// RUTA TEMPORAL DE DIAGNÓSTICO
app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Backend de Savia funcionando"
    });
});

// RUTAS
app.use("/api/auth", authRoutes);
app.use("/api/plants", plantRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);

// RUTA PRINCIPAL
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../public/index.html")
    );
});

// MANEJO CENTRALIZADO DE ERRORES
app.use(errorMiddleware);

// CONEXIÓN Y SERVIDOR
const PORT = process.env.PORT || 3333;

async function iniciarServidor() {
    try {
        await initializeDatabase();

        console.log("Base de datos inicializada correctamente");

        app.listen(PORT, () => {
            console.log(
                `Servidor ejecutándose en http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error("Error al iniciar el servidor:", error);
        process.exit(1);
    }
}

iniciarServidor();

import { connectDB } from "../config/database.js";

try {
    const db = await connectDB();

    console.log("Base de datos seleccionada:", db.databaseName);
    console.log("Conexión funcionando correctamente");

    process.exit(0);
} catch (error) {
    console.error("No se pudo conectar a MongoDB");
    process.exit(1);
}
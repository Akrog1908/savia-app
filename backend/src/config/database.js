
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME;

if (!uri || !dbName) {
    throw new Error("Faltan MONGODB_URI o DB_NAME en el archivo .env");
}

const client = new MongoClient(uri);

let db;

export async function connectDB() {
    try {
        if (!db) {
            await client.connect();

            db = client.db(dbName);

            console.log("MongoDB conectado correctamente");
            console.log("Base de datos seleccionada:", db.databaseName);

            const collections = await db.listCollections().toArray();

            console.log(
                "Colecciones encontradas:",
                collections.map(collection => collection.name)
            );
        }

        return db;

    } catch (error) {
        console.error("Error al conectar con MongoDB:", error);
        throw error;
    }
}

// Verificar índices necesarios.
export async function initializeDatabase() {
    const database = await connectDB();

    const indexes = await database.collection("plants").indexes();

    const slugIndex = indexes.find(index =>
        index.key?.slug === 1 && index.unique === true
    );

    if (!slugIndex) {
        throw new Error("No existe un índice único para slug");
    }

    console.log("Índice único de slug verificado correctamente");
}

import fs from "fs";
import { connectDB } from "../config/database.js";

try {
    console.log("Leyendo plants.json...");

    const data = fs.readFileSync("./plants.json", "utf-8");
    const plants = JSON.parse(data);

    console.log(`Plantas encontradas: ${plants.length}`);

    const db = await connectDB();
    const collection = db.collection("plants");

    console.log("Insertando plantas en MongoDB...");

    const result = await collection.insertMany(plants);

    console.log(`Plantas insertadas correctamente: ${result.insertedCount}`);

    process.exit(0);

} catch (error) {

    console.error("Error durante la importación:");
    console.error(error);

    process.exit(1);
}
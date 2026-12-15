
import { connectDB } from "../src/config/database.js";

async function migrarUserPlants() {
    const db = await connectDB();

    const usersCollection = db.collection("users");
    const relationsCollection = db.collection("userPlants");

    const relations = await relationsCollection.find({}).toArray();

    let migrated = 0;
    let skipped = 0;
    let missingUsers = 0;

    console.log(`Relaciones encontradas: ${relations.length}`);

    for (const relation of relations) {
        const user = await usersCollection.findOne({
            _id: relation.userId
        });

        if (!user) {
            missingUsers++;
            console.log(`Usuario inexistente: ${relation.userId}`);
            continue;
        }

        const plants = Array.isArray(user.plants)
            ? user.plants
            : [];

        const alreadyExists = plants.some(
            item => String(item.plantId) === String(relation.plantId)
        );

        if (alreadyExists) {
            skipped++;
            continue;
        }

        await usersCollection.updateOne(
            { _id: relation.userId },
            {
                $push: {
                    plants: {
                        plantId: relation.plantId,
                        createdAt: relation.createdAt || new Date()
                    }
                }
            }
        );

        migrated++;
    }

    console.log("\n--- RESULTADO DE LA MIGRACIÓN ---");
    console.log(`Relaciones migradas: ${migrated}`);
    console.log(`Relaciones ya existentes: ${skipped}`);
    console.log(`Usuarios inexistentes: ${missingUsers}`);
    console.log("Migración finalizada.");
}

migrarUserPlants().catch(error => {
    console.error("Error durante la migración:", error);
    process.exitCode = 1;
});

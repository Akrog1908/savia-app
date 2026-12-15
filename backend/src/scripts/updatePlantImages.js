import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "../config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "../..");
const imageDir = path.join(projectRoot, "public", "images", "plants");

// Solo se cargan imágenes que realmente existen en public/images/plants.
const imagenes = [
    { archivo: "monstera.webp", slugs: ["monstera", "monstera-deliciosa"], nombres: ["Monstera"] },
    { archivo: "poto.webp", slugs: ["pothos", "poto"], nombres: ["Poto", "Potos"] },
    { archivo: "sansevieria.webp", slugs: ["snake-plant", "sansevieria"], nombres: ["Lengua de suegra"] },
    { archivo: "lirio_de_la_paz.webp", slugs: ["peace-lily", "peace-lily-plant"], nombres: ["Lirio de la paz"] },
    { archivo: "ficus.webp", slugs: ["rubber-plant", "ficus"], nombres: ["Ficus", "Ficus elastica"] },
    { archivo: "lavanda.webp", slugs: ["lavender"], nombres: ["Lavanda"] },
    { archivo: "menta.webp", slugs: ["mint"], nombres: ["Menta"] },
    { archivo: "helecho.webp", slugs: ["fern"], nombres: ["Helecho"] },
    { archivo: "aloe_vera.webp", slugs: ["aloe-vera"], nombres: ["Aloe vera", "Aloe Vera"] },
    { archivo: "echeveria.webp", slugs: ["echeveria"], nombres: ["Echeveria"] },
    { archivo: "arbol_de_jade.webp", slugs: ["jade", "jade-plant"], nombres: ["Árbol de jade"] },
    { archivo: "haworthia_cebra.webp", slugs: ["haworthia", "zebra-haworthia"], nombres: ["Haworthia cebra"] },
    { archivo: "rosa.webp", slugs: ["rose"], nombres: ["Rosa"] },
    { archivo: "girasol.webp", slugs: ["sunflower"], nombres: ["Girasol"] },
    { archivo: "margarita.webp", slugs: ["daisy"], nombres: ["Margarita"] },
    { archivo: "geranio.webp", slugs: ["geranium"], nombres: ["Geranio"] },
    { archivo: "limonero.webp", slugs: ["lemon", "lemon-tree"], nombres: ["Limonero"] },
    { archivo: "olivo.webp", slugs: ["olive", "olive-tree"], nombres: ["Olivo"] },
    { archivo: "arce.webp", slugs: ["maple", "maple-tree"], nombres: ["Arce"] },
    { archivo: "jacaranda.webp", slugs: ["jacaranda"], nombres: ["Jacarandá", "Jacaranda"] },
    { archivo: "orquidea.webp", slugs: ["orchid"], nombres: ["Orquídea", "Orquidea"] },
    { archivo: "cactus.webp", slugs: ["cactus"], nombres: ["Cactus"] },
    { archivo: "hortensia.webp", slugs: ["hydrangea"], nombres: ["Hortensia"] }
];

function existeImagen(archivo) {
    return fs.existsSync(path.join(imageDir, archivo));
}

async function actualizarImagenes() {
    const db = await connectDB();
    const collection = db.collection("plants");

    console.log("Actualizando imágenes de Savia...\n");
    console.log(`Carpeta de imágenes: ${imageDir}\n`);

    let actualizadas = 0;
    let noEncontradas = 0;

    for (const planta of imagenes) {
        if (!existeImagen(planta.archivo)) {
            console.log(`SIN ARCHIVO: ${planta.archivo}`);
            continue;
        }

        const ruta = `/images/plants/${planta.archivo}`;

        const filtro = {
            $or: [
                { slug: { $in: planta.slugs } },
                { common_name: { $in: planta.nombres } }
            ]
        };

        const resultado = await collection.updateMany(
            filtro,
            { $set: { image: ruta }, $unset: { img: "" } }
        );

        if (resultado.matchedCount > 0) {
            actualizadas += resultado.modifiedCount;
            console.log(`OK  ${planta.nombres[0]} -> ${ruta} (${resultado.modifiedCount} actualizada/s)`);
        } else {
            noEncontradas++;
            console.log(`NO ENCONTRADA: ${planta.nombres[0]} | slugs: ${planta.slugs.join(", ")}`);
        }
    }

    console.log("\n=================================");
    console.log(`Imágenes actualizadas: ${actualizadas}`);
    console.log(`Plantas no encontradas: ${noEncontradas}`);
    console.log("=================================");
}

try {
    await actualizarImagenes();
} catch (error) {
    console.error("Error actualizando imágenes:");
    console.error(error);
    process.exitCode = 1;
}

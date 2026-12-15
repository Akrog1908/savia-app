import fs from "fs";

const data = fs.readFileSync("./plants.json", "utf-8");
const plants = JSON.parse(data);

console.log("=================================");
console.log("       ANALISIS DE SAVIA");
console.log("=================================");

console.log("Cantidad de plantas:", plants.length);

const categories = [
    ...new Set(
        plants
            .map(plant => plant.category)
            .filter(Boolean)
    )
];

console.log("\nCATEGORIAS ENCONTRADAS:");

for (const category of categories) {
    console.log("-", category);
}
const subcategories = [
    ...new Set(
        plants
            .map(plant => plant.subcategory)
            .filter(Boolean)
    )
];

console.log("\nSUBCATEGORIAS ENCONTRADAS:");

for (const subcategory of subcategories) {
    console.log("-", subcategory);
}

console.log("\nTOTAL DE SUBCATEGORIAS:", subcategories.length);

console.log("\nTOTAL DE CATEGORIAS:", categories.length);

console.log("\n=================================");
console.log("       FIN DEL ANALISIS");
console.log("=================================");
console.log("\nPLANTAS POR CATEGORIA:");

for (const category of categories) {
    const cantidad = plants.filter(
        plant => plant.category === category
    ).length;

    console.log(`- ${category}: ${cantidad}`);
}
// Esquema y validaciones de la entidad Plant.
// Se utiliza con el driver nativo de MongoDB, sin agregar Mongoose.

export const plantSchema = {
    common_name: { type: "string", required: true },
    scientific_name: { type: "string", required: true },
    slug: { type: "string", required: true },
    category: { type: "string", required: false },
    image: { type: "string", required: false },
    description: { type: "string", required: false },
    sun: { type: "string", required: false },
    water: { type: "string", required: false }
};

const allowedFields = Object.keys(plantSchema);


export function validatePlantSchema(plant, partial = false) {
    if (!plant || typeof plant !== "object" || Array.isArray(plant)) {
        return "Los datos de la planta no son válidos";
    }

    const allowedFields = Object.keys(plantSchema);

    const unknownFields = Object.keys(plant).filter(
        field => !allowedFields.includes(field)
    );

    if (unknownFields.length) {
        return `Los campos no son válidos: ${unknownFields.join(", ")}`;
    }

    if (Object.keys(plant).length === 0) {
        return "Debés enviar al menos un campo para modificar";
    }

    for (const [field, rules] of Object.entries(plantSchema)) {
        const value = plant[field];

        if (!partial && rules.required && (typeof value !== "string" || !value.trim())) {
            return `El campo ${field} es obligatorio`;
        }

        if (value !== undefined && typeof value !== rules.type) {
            return `El campo ${field} debe ser texto`;
        }

        if (value !== undefined && typeof value === "string" && !value.trim()) {
            return `El campo ${field} no puede estar vacío`;
        }
    }

    if (plant.slug !== undefined &&
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(plant.slug.trim())) {
        return "El slug debe contener letras, números y guiones";
    }

    return null;
}


export function normalizePlant(plant) {
    const normalized = {};
    for (const field of allowedFields) {
        if (plant[field] !== undefined) normalized[field] = plant[field].trim();
    }
    return normalized;
}

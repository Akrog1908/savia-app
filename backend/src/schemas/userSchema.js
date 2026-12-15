// Esquema y validaciones de la entidad User.

export const userSchema = {
    name: { type: "string", required: true, maxLength: 60 },
    email: { type: "string", required: true, maxLength: 254 },
    passwordHash: { type: "string", required: true },
    role: { type: "string", required: true, enum: ["user", "admin"] },
    photo: { type: "string", required: false },
    description: { type: "string", required: false },
    createdAt: { type: "date", required: true }
};

export function validateRegistrationSchema({ name, email, password } = {}) {
    if (typeof name !== "string" || !name.trim()) {
        return "El nombre es obligatorio";
    }
    if (name.trim().length > 60) {
        return "El nombre no puede superar los 60 caracteres";
    }
    if (typeof email !== "string" || !email.trim()) {
        return "El correo electrónico es obligatorio";
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return "El correo electrónico no es válido";
    }
    if (typeof password !== "string") {
        return "La contraseña no es válida";
    }
    if (password.length < 8) {
        return "La contraseña debe tener al menos 8 caracteres";
    }
    return null;
}

export function validateUserProfileSchema(user) {
    if (!user || typeof user !== "object" || Array.isArray(user)) {
        return "Los datos del perfil no son válidos";
    }

    const allowed = ["name", "photo", "description"];
    const unknown = Object.keys(user).filter(field => !allowed.includes(field));
    if (unknown.length) return "El perfil contiene campos no permitidos";

    for (const field of allowed) {
        if (user[field] !== undefined && typeof user[field] !== "string") {
            return `El campo ${field} debe ser texto`;
        }
    }

    if (user.name !== undefined && (!user.name.trim() || user.name.trim().length > 60)) {
        return "El nombre debe tener entre 1 y 60 caracteres";
    }

    return null;
}

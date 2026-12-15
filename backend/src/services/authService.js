
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectDB } from "../config/database.js";
import { validateRegistrationSchema } from "../schemas/userSchema.js";

// REGISTRO DE USUARIOS
export async function registerUser(userData) {
    // VALIDAR DATOS SEGÚN EL ESQUEMA
    const validationError = validateRegistrationSchema(userData);

    if (validationError) {
        const error = new Error(validationError);
        error.status = 400;
        throw error;
    }

    const db = await connectDB();
    const users = db.collection("users");

    const name = userData.name.trim();
    const email = userData.email.trim().toLowerCase();
    const password = userData.password;

    // COMPROBAR SI EXISTE EL USUARIO
    const existingUser = await users.findOne({ email });

    if (existingUser) {
        const error = new Error("El correo electrónico ya está registrado");
        error.status = 409;
        throw error;
    }

    // ENCRIPTAR CONTRASEÑA
    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = {
        name,
        email,
        passwordHash,
        role: "user",
        photo: "",
        description: "",
        createdAt: new Date()
    };

    try {
        const result = await users.insertOne(newUser);

        return {
            id: result.insertedId.toString(),
            name,
            email,
            role: "user",
            photo: "",
            description: ""
        };

    } catch (error) {
        // PROTECCIÓN CONTRA CORREOS DUPLICADOS
        if (error.code === 11000) {
            const duplicateError = new Error(
                "El correo electrónico ya está registrado"
            );
            duplicateError.status = 409;
            throw duplicateError;
        }

        throw error;
    }
}

// INICIO DE SESIÓN
export async function loginUser(email, password) {
    const db = await connectDB();
    const users = db.collection("users");

    // NORMALIZAR Y VALIDAR DATOS
    const normalizedEmail = typeof email === "string"
        ? email.trim().toLowerCase()
        : "";

    if (!normalizedEmail || typeof password !== "string" || !password) {
        throw new Error("Email y contraseña son obligatorios");
    }

    if (
        normalizedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
        throw new Error("Credenciales incorrectas");
    }

    const user = await users.findOne({
        email: normalizedEmail
    });

    if (!user || !user.passwordHash) {
        throw new Error("Credenciales incorrectas");
    }

    // COMPROBAR CONTRASEÑA
    const passwordValid = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!passwordValid) {
        throw new Error("Credenciales incorrectas");
    }

    // COMPROBAR CONFIGURACIÓN JWT
    if (!process.env.JWT_SECRET) {
        throw new Error(
            "La configuración de autenticación no está disponible"
        );
    }

    const role = user.role === "admin" ? "admin" : "user";

    const token = jwt.sign(
        {
            id: user._id.toString(),
            email: user.email,
            role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );

    return {
        token,
        user: {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role,
            photo: user.photo,
            description: user.description
        }
    };
}

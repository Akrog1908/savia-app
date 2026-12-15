
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usersApi } from "../api/api";

const DEFAULT_PHOTO = "/images/clients/yo.png";

export default function ProfilePage() {
    const { user, login } = useAuth();

    const [form, setForm] = useState({
        name: "",
        description: "",
        photo: ""
    });

    const [photoFile, setPhotoFile] = useState(null);
    const [preview, setPreview] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Cargar información del perfil.
    useEffect(() => {
        async function loadProfile() {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                const data = await usersApi.get(user.id);

                setForm({
                    name: data.name || "",
                    description: data.description || "",
                    photo: data.photo || ""
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [user?.id]);

    // Liberar la URL temporal cuando cambia la vista previa.
    useEffect(() => {
        if (!preview) return;

        return () => URL.revokeObjectURL(preview);
    }, [preview]);

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(current => ({
            ...current,
            [name]: value
        }));
    }

    // Seleccionar y validar una imagen.
    function handlePhotoChange(e) {
        const file = e.target.files?.[0];

        setError("");
        setMessage("");

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Seleccioná una imagen JPG, PNG o WEBP.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("La imagen no puede superar los 5 MB.");
            e.target.value = "";
            return;
        }

        setPhotoFile(file);
        setPreview(URL.createObjectURL(file));
    }

    // Guardar perfil.
    async function submit(e) {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!form.name.trim()) {
            setError("El nombre es obligatorio.");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", form.name.trim());
            formData.append(
                "description",
                form.description.trim()
            );

            if (photoFile) {
                formData.append("photo", photoFile);
            }

            const updatedUser = await usersApi.update(
                user.id,
                formData
            );

            const token = localStorage.getItem("savia_token");

            login({
                token,
                user: {
                    ...user,
                    ...updatedUser
                }
            });

            setForm({
                name: updatedUser.name || "",
                description: updatedUser.description || "",
                photo: updatedUser.photo || ""
            });

            setPhotoFile(null);
            setPreview("");

            setMessage("Perfil actualizado correctamente.");

            // Limpiar el selector para permitir elegir la misma foto.
            e.target.reset();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="container page">
                <p>Cargando perfil...</p>
            </main>
        );
    }

    const displayedPhoto =
        preview || form.photo || DEFAULT_PHOTO;

    return (
        <main className="container page narrow">
            <p className="eyebrow">TU CUENTA</p>

            <h1>Mi perfil</h1>

            <p className="muted">
                Administrá tu información personal.
            </p>

            <form
                className="form-card profile-form"
                onSubmit={submit}
            >
                <div className="profile-preview">
                    <img
                        src={displayedPhoto}
                        alt="Foto de perfil"
                        onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = DEFAULT_PHOTO;
                        }}
                    />
                </div>

                <label htmlFor="profilePhoto">
                    Foto de perfil

                    <input
                        id="profilePhoto"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoChange}
                        disabled={saving}
                    />

                    <small className="muted">
                        JPG, PNG o WEBP. Máximo 5 MB.
                    </small>
                </label>

                <label htmlFor="name">
                    Nombre

                    <input
                        id="name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        maxLength="60"
                        required
                        disabled={saving}
                    />
                </label>

                <label htmlFor="email">
                    Correo electrónico

                    <input
                        id="email"
                        value={user?.email || ""}
                        disabled
                    />
                </label>

                <label htmlFor="description">
                    Descripción

                    <textarea
                        id="description"
                        name="description"
                        rows="4"
                        value={form.description}
                        onChange={handleChange}
                        maxLength="500"
                        placeholder="Contanos algo sobre vos..."
                        disabled={saving}
                    />
                </label>

                {error && (
                    <p className="alert error">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="alert success">
                        {message}
                    </p>
                )}

                <button
                    className="button"
                    type="submit"
                    disabled={saving}
                >
                    {saving ? "Guardando..." : "Guardar cambios"}
                </button>
            </form>
        </main>
    );
}


import { useEffect, useState } from "react";
import { plantsApi } from "../api/api";

const emptyPlant = {
    common_name: "",
    scientific_name: "",
    slug: "",
    category: "",
    image: "",
    description: "",
    sun: "",
    water: ""
};

export default function AdminPlantsPage() {
    const [plants, setPlants] = useState([]);
    const [form, setForm] = useState(emptyPlant);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function loadPlants() {
        try {
            setLoading(true);
            setError("");

            const data = await plantsApi.list();
            setPlants(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPlants();
    }, []);

    function openForm(plant = null) {
        setEditing(plant?._id || null);

        setForm(
            plant
                ? {
                    common_name: plant.common_name || "",
                    scientific_name: plant.scientific_name || "",
                    slug: plant.slug || "",
                    category: plant.category || "",
                    image: plant.image || plant.img || "",
                    description: plant.description || "",
                    sun: plant.sun || "",
                    water: plant.water || ""
                }
                : emptyPlant
        );

        setShowForm(true);
        setError("");
        setMessage("");
    }

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(current => ({
            ...current,
            [name]: value
        }));
    }

    async function savePlant(e) {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (
                !form.common_name.trim() ||
                !form.scientific_name.trim() ||
                !form.slug.trim()
            ) {
                throw new Error(
                    "Completá el nombre común, científico y el slug."
                );
            }

            if (editing) {
                await plantsApi.update(editing, form);
                setMessage("Planta actualizada correctamente.");
            } else {
                await plantsApi.create(form);
                setMessage("Planta creada correctamente.");
            }

            setShowForm(false);
            setForm(emptyPlant);
            setEditing(null);

            await loadPlants();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function deletePlant(plant) {
        const confirmed = window.confirm(
            `¿Eliminar ${plant.common_name} de la wiki? Esta acción no se puede deshacer.`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await plantsApi.remove(plant._id);

            setMessage(
                `${plant.common_name} fue eliminada de la wiki.`
            );

            await loadPlants();
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <main className="container page">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">PANEL DE ADMINISTRACIÓN</p>
                    <h1>Administrar plantas</h1>
                    <p className="muted">
                        Gestioná las especies que forman parte de la wiki de Savia.
                    </p>
                </div>

                <button
                    className="button"
                    onClick={() => openForm()}
                >
                    + Nueva planta
                </button>
            </div>

            {error && (
                <p className="alert error">{error}</p>
            )}

            {message && (
                <p className="alert success">{message}</p>
            )}

            {loading ? (
                <p>Cargando plantas...</p>
            ) : plants.length === 0 ? (
                <div className="empty">
                    <h3>No hay plantas registradas</h3>
                    <p>Agregá la primera especie a la wiki.</p>
                </div>
            ) : (
                <div className="plant-grid">
                    {plants.map(plant => (
                        <article
                            className="plant-card"
                            key={plant._id}
                        >
                            <img
                                src={
                                    plant.image ||
                                    plant.img ||
                                    "/images/plants/menta.webp"
                                }
                                alt={plant.common_name || "Planta"}
                                onError={e => {
                                    e.currentTarget.src =
                                        "/images/plants/menta.webp";
                                }}
                            />

                            <div className="plant-card-body">
                                <span className="tag">
                                    {plant.category || "Planta"}
                                </span>

                                <h3>{plant.common_name}</h3>

                                <p className="scientific">
                                    {plant.scientific_name}
                                </p>

                                <div className="actions">
                                    <button
                                        className="button button-secondary"
                                        onClick={() => openForm(plant)}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        className="button button-danger"
                                        onClick={() => deletePlant(plant)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {showForm && (
                <div
                    className="modal-backdrop"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) {
                            setShowForm(false);
                        }
                    }}
                >
                    <form
                        className="form-card modal-card"
                        onSubmit={savePlant}
                    >
                        <button
                            type="button"
                            className="close"
                            onClick={() => setShowForm(false)}
                        >
                            ×
                        </button>

                        <p className="eyebrow">
                            {editing ? "EDITAR ESPECIE" : "NUEVA ESPECIE"}
                        </p>

                        <h2>
                            {editing ? "Editar planta" : "Agregar planta"}
                        </h2>

                        <label>
                            Nombre común
                            <input
                                name="common_name"
                                value={form.common_name}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Nombre científico
                            <input
                                name="scientific_name"
                                value={form.scientific_name}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Slug
                            <input
                                name="slug"
                                value={form.slug}
                                onChange={handleChange}
                                placeholder="nombre-de-la-planta"
                                required
                            />
                        </label>

                        <label>
                            Categoría
                            <input
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Imagen (ruta o URL)
                            <input
                                name="image"
                                value={form.image}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Descripción
                            <textarea
                                name="description"
                                rows="3"
                                value={form.description}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Luz
                            <input
                                name="sun"
                                value={form.sun}
                                onChange={handleChange}
                            />
                        </label>

                        <label>
                            Riego
                            <input
                                name="water"
                                value={form.water}
                                onChange={handleChange}
                            />
                        </label>

                        {error && (
                            <p className="alert error">{error}</p>
                        )}

                        <div className="actions">
                            <button
                                type="button"
                                className="button button-ghost"
                                onClick={() => setShowForm(false)}
                            >
                                Cancelar
                            </button>

                            <button
                                className="button"
                                type="submit"
                                disabled={saving}
                            >
                                {saving ? "Guardando..." : "Guardar"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </main>
    );
}

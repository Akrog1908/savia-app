
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { usersApi } from "../api/api";

export default function AdminUserDetailPage() {
    const { id } = useParams();

    const [user, setUser] = useState(null);
    const [plants, setPlants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [removing, setRemoving] = useState(null);

    async function loadData() {
        try {
            setLoading(true);
            setError("");

            const [userData, plantsData] = await Promise.all([
                usersApi.get(id),
                usersApi.plants(id)
            ]);

            setUser(userData);
            setPlants(plantsData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [id]);

    async function handleRemovePlant(plant) {
        const confirmed = window.confirm(
            `¿Quitar ${plant.common_name} de la colección de ${user.name}?`
        );

        if (!confirmed) return;

        try {
            setRemoving(plant._id);
            setError("");
            setMessage("");

            await usersApi.removePlant(id, plant._id);

            setPlants(current =>
                current.filter(item => item._id !== plant._id)
            );

            setMessage(
                `${plant.common_name} fue quitada de la colección.`
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setRemoving(null);
        }
    }

    if (loading) {
        return (
            <main className="container page">
                <p>Cargando información del usuario...</p>
            </main>
        );
    }

    if (error && !user) {
        return (
            <main className="container page">
                <p className="alert error">{error}</p>
                <Link className="button button-secondary" to="/admin/usuarios">
                    Volver a usuarios
                </Link>
            </main>
        );
    }

    return (
        <main className="container page">
            <Link
                className="button button-secondary"
                to="/admin/usuarios"
            >
                ← Volver a usuarios
            </Link>

            <section className="section-heading" style={{ marginTop: "2rem" }}>
                <div>
                    <p className="eyebrow">COLECCIÓN DEL USUARIO</p>
                    <h1>{user?.name}</h1>
                    <p className="muted">{user?.email}</p>
                </div>

                <span className="badge">
                    {plants.length} plantas
                </span>
            </section>

            {error && <p className="alert error">{error}</p>}
            {message && <p className="alert success">{message}</p>}

            {plants.length === 0 ? (
                <div className="empty">
                    <h3>Esta colección está vacía</h3>
                    <p>El usuario todavía no agregó plantas.</p>
                </div>
            ) : (
                <div className="plant-grid">
                    {plants.map(plant => (
                        <article
                            className="plant-card"
                            key={plant._id}
                        >
                           <img
    src={plant.image || plant.img || "/images/plant-placeholder.png"}
    alt={plant.common_name || "Planta"}
    onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = "/images/plant-placeholder.png";
    }}
/>

                            <div className="plant-card-content">
                                <h3>
                                    {plant.common_name || plant.name || "Planta sin nombre"}
                                </h3>

                                <p className="muted">
                                    {plant.scientific_name || ""}
                                </p>

                                <button
                                    className="button button-danger"
                                    disabled={removing === plant._id}
                                    onClick={() => handleRemovePlant(plant)}
                                >
                                    {removing === plant._id
                                        ? "Quitando..."
                                        : "Quitar de colección"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

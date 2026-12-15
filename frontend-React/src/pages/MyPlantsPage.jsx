
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { myPlantsApi, plantsApi } from "../api/api";
import PlantCard from "../components/PlantCard";

export default function MyPlantsPage() {
    const [plants, setPlants] = useState([]);
    const [catalog, setCatalog] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [selectedPlant, setSelectedPlant] = useState("");

    // Cargar catálogo y colección personal.
    async function loadData() {
        try {
            setLoading(true);
            setError("");

            const user = JSON.parse(
                localStorage.getItem("savia_user")
            );

            if (!user?.id) {
                throw new Error("No se pudo identificar al usuario.");
            }

            const [catalogData, myPlants] = await Promise.all([
                plantsApi.list(),
                myPlantsApi.list(user.id)
            ]);

            setCatalog(catalogData);
            setPlants(myPlants);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    // Agregar una planta a la colección.
    async function addPlant(e) {
        e.preventDefault();

        if (!selectedPlant) {
            setError("Seleccioná una planta.");
            return;
        }

        try {
            setError("");
            setMessage("");

            await myPlantsApi.add(selectedPlant);

            setSelectedPlant("");
            setMessage("Planta agregada a tu colección.");

            await loadData();
        } catch (err) {
            setError(err.message);
        }
    }

    // Quitar una planta de la colección.
    async function removePlant(plantId) {
        const confirmed = window.confirm(
            "¿Querés quitar esta planta de tu colección?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await myPlantsApi.remove(plantId);

            setMessage("Planta quitada de tu colección.");

            await loadData();
        } catch (err) {
            setError(err.message);
        }
    }

    // Evitar mostrar especies que ya están en la colección.
    const availablePlants = catalog.filter(
        plant =>
            !plants.some(
                myPlant =>
                    String(myPlant._id) === String(plant._id)
            )
    );

    return (
        <main className="container page">

            <div className="section-heading">
                <div>
                    <p className="eyebrow">MI ESPACIO VERDE</p>

                    <h1>Mis plantas</h1>

                    <p className="muted">
                        Organizá las especies que forman parte de tu colección.
                    </p>
                </div>

                <span className="badge">
                    {plants.length} plantas
                </span>
            </div>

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

            {/* FORMULARIO PARA AGREGAR PLANTAS */}
            <form className="form-card" onSubmit={addPlant}>
                <h2>Agregar una planta</h2>

                <label htmlFor="plantSelect">
                    Seleccioná una especie de la wiki
                </label>

                <select
                    id="plantSelect"
                    value={selectedPlant}
                    onChange={e => setSelectedPlant(e.target.value)}
                    disabled={loading || availablePlants.length === 0}
                >
                    <option value="">
                        Elegir planta...
                    </option>

                    {availablePlants.map(plant => (
                        <option
                            key={plant._id}
                            value={plant._id}
                        >
                            {plant.common_name || "Planta sin nombre"}
                        </option>
                    ))}
                </select>

                {availablePlants.length === 0 && !loading && (
                    <p className="muted">
                        Ya agregaste todas las especies disponibles.
                    </p>
                )}

                <button
                    className="button"
                    type="submit"
                    disabled={!selectedPlant || loading}
                >
                    + Agregar a mi colección
                </button>
            </form>

            {/* COLECCIÓN PERSONAL */}
            <section style={{ marginTop: "2rem" }}>
                <h2>Mi colección</h2>

                {loading ? (
                    <p>Cargando plantas...</p>
                ) : plants.length === 0 ? (
                    <div className="empty">
                        <h3>Tu colección está vacía</h3>

                        <p>
                            Agregá tu primera especie desde la wiki.
                        </p>

                        <Link
                            to="/"
                            className="button button-secondary"
                        >
                            Explorar plantas
                        </Link>
                    </div>
                ) : (
                    <div className="plant-grid">
                        {plants.map(plant => (
                            <PlantCard
                                key={plant._id}
                                plant={plant}
                                onRemove={removePlant}
                            />
                        ))}
                    </div>
                )}
            </section>

        </main>
    );
}

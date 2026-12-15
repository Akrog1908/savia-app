
import { Link } from "react-router-dom";

export default function PlantCard({
    plant,
    onRemove = null
}) {
    const image =
        plant.image ||
        plant.img ||
        "/images/plants/menta.webp";

    return (
        <article className="plant-card">
            <img
                src={image}
                alt={plant.common_name || "Planta"}
                onError={e => {
                    if (!e.currentTarget.src.endsWith("/images/plants/menta.webp")) {
                        e.currentTarget.src = "/images/plants/menta.webp";
                    }
                }}
            />

            <div className="plant-card-body">
                <span className="tag">
                    {plant.category || "Planta"}
                </span>

                <h3>{plant.common_name || "Sin nombre"}</h3>

                <p className="scientific">
                    {plant.scientific_name}
                </p>

                <p className="muted">
                    ☀ {plant.sun || "Luz no especificada"}
                    {" · "}
                    💧 {plant.water || "Riego no especificado"}
                </p>

                <div className="actions">
                    <Link
                        className="button button-secondary"
                        to={`/plantas/${plant.slug}`}
                    >
                        Ver cuidados
                    </Link>

                    {onRemove && (
                        <button
                            type="button"
                            className="button button-danger"
                            onClick={() => onRemove(plant._id)}
                        >
                            Quitar
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { usersApi } from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function AdminUsersPage() {
    const { user } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function loadUsers() {
        try {
            setLoading(true);
            setError("");

            const data = await usersApi.list();
            setUsers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    // Cambiar rol de usuario.
    async function changeRole(currentUser) {
        const newRole =
            currentUser.role === "admin" ? "user" : "admin";

        const action =
            newRole === "admin"
                ? "convertir en administrador"
                : "quitar los permisos de administrador";

        const confirmed = window.confirm(
            `¿Querés ${action} a ${currentUser.name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            const result = await usersApi.changeRole(
                currentUser._id,
                newRole
            );

            setUsers(currentUsers =>
                currentUsers.map(item =>
                    String(item._id) === String(currentUser._id)
                        ? { ...item, role: result.user.role }
                        : item
                )
            );

            setMessage(
                `El rol de ${currentUser.name} se actualizó correctamente.`
            );
        } catch (err) {
            setError(err.message);
        }
    }

    // Eliminar usuario.
    async function deleteUser(id, name) {
        const confirmed = window.confirm(
            `¿Estás seguro de que querés eliminar la cuenta de ${name}?\n\nTambién se eliminará su colección personal. Esta acción no se puede deshacer.`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await usersApi.remove(id);

            setUsers(currentUsers =>
                currentUsers.filter(
                    currentUser =>
                        String(currentUser._id) !== String(id)
                )
            );

            setMessage(
                `La cuenta de ${name} fue eliminada correctamente.`
            );
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <main className="container page">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">ADMINISTRACIÓN</p>
                    <h1>Usuarios registrados</h1>
                    <p className="muted">
                        Administrá las cuentas y consultá sus colecciones.
                    </p>
                </div>

                <span className="badge">
                    {users.length} usuarios
                </span>
            </div>

            {error && (
                <p className="alert error">{error}</p>
            )}

            {message && (
                <p className="alert success">{message}</p>
            )}

            {loading ? (
                <p>Cargando usuarios...</p>
            ) : users.length === 0 ? (
                <div className="empty">
                    <h3>No hay usuarios registrados</h3>
                </div>
            ) : (
                <div className="client-grid">
                    {users.map(currentUser => {
                        const isCurrentUser =
                            String(currentUser._id) === String(user?.id);

                        const isAdmin =
                            currentUser.role === "admin";

                        return (
                            <article
                                className="client-card"
                                key={currentUser._id}
                            >
                                <img
                                    src={
                                        currentUser.photo ||
                                        "/images/clients/yo.png"
                                    }
                                    alt={currentUser.name || "Usuario"}
                                    onError={e => {
                                        e.currentTarget.src =
                                            "/images/clients/yo.png";
                                    }}
                                />

                                <div>
                                    <h3>{currentUser.name}</h3>

                                    <p className="muted">
                                        {currentUser.email}
                                    </p>

                                    <p className="muted">
                                        Rol:{" "}
                                        {isAdmin
                                            ? "Administrador"
                                            : "Usuario"}
                                    </p>

                                    <div className="actions">
                                        <Link
                                            className="button button-secondary"
                                            to={`/admin/usuarios/${currentUser._id}/plantas`}
                                        >
                                            Ver colección
                                        </Link>

                                        {!isCurrentUser && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="button"
                                                    onClick={() =>
                                                        changeRole(currentUser)
                                                    }
                                                >
                                                    {isAdmin
                                                        ? "Quitar administrador"
                                                        : "Hacer administrador"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="button button-danger"
                                                    onClick={() =>
                                                        deleteUser(
                                                            currentUser._id,
                                                            currentUser.name
                                                        )
                                                    }
                                                >
                                                    Eliminar
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {isCurrentUser && (
                                        <p className="muted">
                                            Esta es tu cuenta.
                                        </p>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { request } from "../api/api";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();

        setError("");
        setBusy(true);

        try {
            const data = await request("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email,
                    password
                })
            });

            login(data);
            navigate("/");

        } catch (err) {
            setError(err.message || "No se pudo iniciar sesión");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-wrap">
            <form className="form-card" onSubmit={submit}>
                <p className="eyebrow">BIENVENIDO A SAVIA</p>

                <h1>Iniciar sesión</h1>

                <p className="muted">
                    Ingresá para administrar tus clientes y plantas.
                </p>

                {error && (
                    <p className="alert error">
                        {error}
                    </p>
                )}

                <label>
                    Correo electrónico

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                    />
                </label>

                <label>
                    Contraseña

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                </label>

                <button className="button" disabled={busy}>
                    {busy ? "Ingresando..." : "Ingresar"}
                </button>

                <p className="form-foot">
                    ¿No tenés cuenta?{" "}
                    <Link to="/registro">
                        Registrate
                    </Link>
                </p>
            </form>
        </main>
    );
}

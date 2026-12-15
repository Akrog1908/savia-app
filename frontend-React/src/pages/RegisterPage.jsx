
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../api/api.js";

export default function RegisterPage() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);

    const nav = useNavigate();

    function change(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function submit(e) {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (form.password.length < 8) {
            setError("La contraseña debe tener al menos 8 caracteres.");
            return;
        }

        setBusy(true);

        try {
            await request("/auth/register", {
                method: "POST",
                body: JSON.stringify(form)
            });

            setSuccess(
                "Cuenta creada correctamente. Ya podés iniciar sesión."
            );

            setTimeout(() => {
                nav("/login");
            }, 900);

        } catch (err) {
            setError(err.message || "No se pudo crear la cuenta.");

        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-wrap">
            <form className="form-card" onSubmit={submit}>
                <p className="eyebrow">UN LUGAR PARA TUS PLANTAS</p>

                <h1>Crear cuenta</h1>

                <p className="muted">
                    Registrate para gestionar tus clientes y colecciones.
                </p>

                {error && (
                    <p className="alert error">{error}</p>
                )}

                {success && (
                    <p className="alert success">{success}</p>
                )}

                <label>
                    Nombre
                    <input
                        name="name"
                        value={form.name}
                        onChange={change}
                        required
                        maxLength="100"
                    />
                </label>

                <label>
                    Correo electrónico
                    <input
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={change}
                        required
                    />
                </label>

                <label>
                    Contraseña
                    <input
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={change}
                        minLength="8"
                        required
                    />
                </label>

                <small className="muted">
                    Mínimo 8 caracteres.
                </small>

                <button className="button" disabled={busy}>
                    {busy ? "Creando cuenta..." : "Registrarme"}
                </button>

                <p className="form-foot">
                    ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
                </p>
            </form>
        </main>
    );
}

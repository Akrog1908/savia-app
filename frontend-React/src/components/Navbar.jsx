
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    function closeMenu() {
        setMenuOpen(false);
    }

    function salir() {
        logout();
        closeMenu();
        navigate("/");
    }

    return (
        <header className="header">
            <div className="container header-inner">

                <div className="header-top">
                    <Link to="/" className="logo" onClick={closeMenu}>
                        <span>🌿</span> Savia
                    </Link>

                    <button
                        type="button"
                        className="menu-toggle"
                        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>
                </div>

                <nav className={`nav ${menuOpen ? "nav-open" : ""}`}>

                    <NavLink to="/" onClick={closeMenu}>
                        Plantas
                    </NavLink>

                    {user && (
                        <>
                            <NavLink to="/mis-plantas" onClick={closeMenu}>
                                Mis plantas
                            </NavLink>

                            <NavLink to="/perfil" onClick={closeMenu}>
                                Mi perfil
                            </NavLink>
                        </>
                    )}

                    {user && isAdmin && (
                        <>
                            <NavLink to="/admin/usuarios" onClick={closeMenu}>
                                Usuarios
                            </NavLink>

                            <NavLink to="/admin/plantas" onClick={closeMenu}>
                                Administrar plantas
                            </NavLink>
                        </>
                    )}

                    {user ? (
                        <button
                            type="button"
                            className="nav-button"
                            onClick={salir}
                        >
                            Cerrar sesión
                        </button>
                    ) : (
                        <>
                            <NavLink to="/login" onClick={closeMenu}>
                                Ingresar
                            </NavLink>

                            <Link
                                className="nav-cta"
                                to="/registro"
                                onClick={closeMenu}
                            >
                                Crear cuenta
                            </Link>
                        </>
                    )}

                </nav>
            </div>
        </header>
    );
}


import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
    return (
        <>
            <Navbar />

            <Outlet />

            <footer className="footer">
                <div className="container">
                    © 2026 Savia · Guía y gestión de plantas
                </div>
            </footer>
        </>
    );
}

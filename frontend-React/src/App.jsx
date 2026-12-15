
import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import CatalogPage from "./pages/CatalogPage";
import PlantDetailPage from "./pages/PlantDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";

import MyPlantsPage from "./pages/MyPlantsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminUserDetailPage from "./pages/AdminUserDetailPage";
import AdminPlantsPage from "./pages/AdminPlantsPage";

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                {/* Páginas públicas */}
                <Route index element={<CatalogPage />} />

                <Route
                    path="/plantas/:slug"
                    element={<PlantDetailPage />}
                />

                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/registro"
                    element={<RegisterPage />}
                />

                {/* Usuarios registrados */}
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/mis-plantas"
                        element={<MyPlantsPage />}
                    />

                    <Route
                        path="/perfil"
                        element={<ProfilePage />}
                    />
                </Route>

                {/* Administradores */}
                <Route element={<AdminRoute />}>
                    <Route
                        path="/admin/usuarios"
                        element={<AdminUsersPage />}
                    />

                    <Route
                        path="/admin/usuarios/:id/plantas"
                        element={<AdminUserDetailPage />}
                    />

                    <Route
                        path="/admin/plantas"
                        element={<AdminPlantsPage />}
                    />
                </Route>

                {/* Página inexistente */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Route>
        </Routes>
    );
}

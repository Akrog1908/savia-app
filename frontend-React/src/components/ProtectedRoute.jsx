import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute(){ const { user, loading }=useAuth(); if(loading) return <main className="container page"><p>Cargando sesión...</p></main>; return user ? <Outlet/> : <Navigate to="/login" replace/>; }

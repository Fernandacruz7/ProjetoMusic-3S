import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { ehAdministrador, estaAutenticado } from "../services/sessaoService";

interface RotaProtegidaProps {
    children: ReactNode;
    somenteAdmin?: boolean;
}

function RotaProtegida({ children, somenteAdmin = false }: RotaProtegidaProps) {
    const location = useLocation();

    if (!estaAutenticado()) {
        const destino = `${location.pathname}${location.search}`;
        return <Navigate to={`/login?redirect=${encodeURIComponent(destino)}`} replace />;
    }

    if (somenteAdmin && !ehAdministrador()) {
        return <Navigate to="/shows" replace />;
    }

    return <>{children}</>;
}

export default RotaProtegida;

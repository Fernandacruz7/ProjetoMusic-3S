import { Navigate, Outlet } from "react-router-dom";
import { ehPerfilAdmin, obterUsuario, sessaoValida } from "../services/sessaoService";

interface Props {
    perfilPermitido?: string;
}

function RotaProtegida({ perfilPermitido }: Props) {
    if (!sessaoValida()) {
        return <Navigate to="/" replace />;
    }

    const usuario = obterUsuario();

    if (!usuario) {
        return <Navigate to="/" replace />;
    }

    if (perfilPermitido) {
        const exigeAdmin = ehPerfilAdmin(perfilPermitido);
        const autorizado = exigeAdmin
            ? ehPerfilAdmin(usuario.perfil)
            : usuario.perfil.trim().toLowerCase() === perfilPermitido.trim().toLowerCase();

        if (!autorizado) {
            return <Navigate to="/home" replace />;
        }
    }

    return <Outlet />;
}

export default RotaProtegida;

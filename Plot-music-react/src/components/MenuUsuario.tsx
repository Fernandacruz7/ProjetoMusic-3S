import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import avatar from "../assets/avatar.png";
import { usePlayer } from "../contexts/PlayerContext";
import { encerrarSessao, obterUsuario } from "../services/sessaoService";

function MenuUsuario() {
    const navigate = useNavigate();
    const { pararPlayer } = usePlayer();
    const [menuAberto, setMenuAberto] = useState(false);
    const [usuario, setUsuario] = useState(obterUsuario);

    function gerenciarLogout() {
        pararPlayer();
        encerrarSessao();
        navigate("/", { replace: true });
    }

    useEffect(() => {
        function atualizarUsuario() {
            setUsuario(obterUsuario());
        }

        window.addEventListener("usuarioAtualizado", atualizarUsuario);
        return () => {
            window.removeEventListener("usuarioAtualizado", atualizarUsuario);
        };
    }, []);

    return (
        <div className="menu-usuario">
            <button
                className="usuario"
                type="button"
                onClick={() => setMenuAberto((aberto) => !aberto)}
            >
                <img src={avatar} alt="Avatar do usuário" />
                <span>Olá, {usuario?.nome || "Ouvinte"}!</span>
                {usuario?.perfil && (
                    <span className="badge-perfil">{usuario.perfil}</span>
                )}
                <i className="fa-solid fa-chevron-down"></i>
            </button>

            <div className={`opcoes-usuario ${menuAberto ? "aberto" : ""}`}>
                <Link to="/perfil" onClick={() => setMenuAberto(false)}>
                    <i className="fa-solid fa-user"></i>
                    Meu Perfil
                </Link>

                <button type="button" onClick={gerenciarLogout}>
                    <i className="fa-solid fa-right-from-bracket"></i>
                    Sair
                </button>
            </div>
        </div>
    );
}

export default MenuUsuario;

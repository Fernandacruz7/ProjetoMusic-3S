import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import avatar from "../assets/avatar.png";
import { encerrarSessao, obterUsuarioLogado } from "../services/sessaoService";

function MenuUsuario() {
    const navigate = useNavigate();
    const [menuAberto, setMenuAberto] = useState(false);
    const [usuario, setUsuario] = useState(obterUsuarioLogado);

    function gerenciarLogout() {
        encerrarSessao();
        setMenuAberto(false);
        navigate("/shows", { replace: true });
    }

    useEffect(() => {
        function atualizarUsuario() {
            setUsuario(obterUsuarioLogado());
        }

        window.addEventListener("usuarioAtualizado", atualizarUsuario);
        return () => {
            window.removeEventListener("usuarioAtualizado", atualizarUsuario);
        };
    }, []);

    if (!usuario) {
        return (
            <Link to="/login" className="botao-rosa">
                <i className="fa-solid fa-right-to-bracket"></i>
                <span>Entrar</span>
            </Link>
        );
    }

    return (
        <div className="menu-usuario">
            <button
                className="usuario"
                type="button"
                onClick={() => setMenuAberto((aberto) => !aberto)}
            >
                <img src={avatar} alt="Avatar do usuário" />
                <span>Olá, {usuario.nome}!</span>
                {usuario.perfil && <span className="badge-perfil">{usuario.perfil}</span>}
                <i className="fa-solid fa-chevron-down"></i>
            </button>

            <div className={`opcoes-usuario ${menuAberto ? "aberto" : ""}`}>
                <Link to="/shows" onClick={() => setMenuAberto(false)}>
                    <i className="fa-solid fa-calendar-days"></i>
                    Shows &amp; Eventos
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

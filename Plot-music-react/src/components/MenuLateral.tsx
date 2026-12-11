import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { ehAdministrador, gerarUrlComSso } from "../services/sessaoService";
import LogoPlotMusic from "./LogoPlotMusic";

const FRONT_EVENTS_URL = (
    import.meta.env.VITE_FRONT_EVENTS_URL || "http://localhost:3001"
)
    .trim()
    .replace(/\/+$/, "");

function MenuLateral() {
    const [isAdmin, setIsAdmin] = useState(ehAdministrador);
    const [, setSessaoVersao] = useState(0);

    useEffect(() => {
        function atualizarPermissoes() {
            setIsAdmin(ehAdministrador());
            setSessaoVersao((v) => v + 1);
        }

        window.addEventListener("usuarioAtualizado", atualizarPermissoes);
        return () => {
            window.removeEventListener("usuarioAtualizado", atualizarPermissoes);
        };
    }, []);

    const urlShows = gerarUrlComSso(FRONT_EVENTS_URL);
    const urlGerenciarShows = gerarUrlComSso(`${FRONT_EVENTS_URL}/gerenciar-shows`);
    const urlGerenciarLetras = gerarUrlComSso(`${FRONT_EVENTS_URL}/gerenciar-letras`);

    return (
        <aside className="menu-lateral">
            <div className="logo-marca">
                <LogoPlotMusic tamanho="sidebar" />
            </div>

            <nav className="menu-navegacao">
                <NavLink
                    to="/home"
                    className={({ isActive }) => (isActive ? "ativo" : "")}
                >
                    <i className="fa-solid fa-house"></i>
                    <span>Catálogo</span>
                </NavLink>

                <NavLink
                    to="/artistas"
                    className={({ isActive }) => (isActive ? "ativo" : "")}
                >
                    <i className="fa-solid fa-microphone-lines"></i>
                    <span>Artistas</span>
                </NavLink>

                <NavLink
                    to="/albuns"
                    className={({ isActive }) => (isActive ? "ativo" : "")}
                >
                    <i className="fa-solid fa-compact-disc"></i>
                    <span>Álbuns</span>
                </NavLink>

                <NavLink
                    to="/musicas"
                    className={({ isActive }) => (isActive ? "ativo" : "")}
                >
                    <i className="fa-solid fa-music"></i>
                    <span>Músicas</span>
                </NavLink>

                <NavLink
                    to="/generos"
                    className={({ isActive }) => (isActive ? "ativo" : "")}
                >
                    <i className="fa-solid fa-sliders"></i>
                    <span>Gêneros</span>
                </NavLink>

                <a
                    href={urlShows}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                        e.currentTarget.href = gerarUrlComSso(FRONT_EVENTS_URL);
                    }}
                >
                    <i className="fa-solid fa-calendar-days"></i>
                    <span>Shows &amp; Eventos</span>
                </a>

                {isAdmin && (
                    <>
                        <a
                            href={urlGerenciarShows}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                                e.currentTarget.href = gerarUrlComSso(
                                    `${FRONT_EVENTS_URL}/gerenciar-shows`
                                );
                            }}
                        >
                            <i className="fa-solid fa-calendar-plus"></i>
                            <span>Gerenciar Shows</span>
                        </a>

                        <a
                            href={urlGerenciarLetras}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                                e.currentTarget.href = gerarUrlComSso(
                                    `${FRONT_EVENTS_URL}/gerenciar-letras`
                                );
                            }}
                        >
                            <i className="fa-solid fa-file-lines"></i>
                            <span>Gerenciar Letras</span>
                        </a>

                        <NavLink
                            to="/usuarios"
                            className={({ isActive }) => (isActive ? "ativo" : "")}
                        >
                            <i className="fa-solid fa-users"></i>
                            <span>Usuários &amp; Perfis</span>
                        </NavLink>
                    </>
                )}
            </nav>

            <footer className="rodape-sidebar">
                <span>Vybe Music</span>
                <small>Streaming &amp; Catálogo</small>
            </footer>
        </aside>
    );
}

export default MenuLateral;

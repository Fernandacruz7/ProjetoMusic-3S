import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { ehAdministrador, gerarUrlComSso } from "../services/sessaoService";
import LogoVybeMusic from "./LogoVybeMusic";

const MUSIC_FRONT_URL = (
    import.meta.env.VITE_MUSIC_FRONT_URL || "http://localhost:3000"
)
    .trim()
    .replace(/\/+$/, "");

const LINKS_VYBE_MUSIC = [
    { label: "Início", rota: "/home", icone: "fa-solid fa-house" },
    { label: "Artistas", rota: "/artistas", icone: "fa-solid fa-microphone-lines" },
    { label: "Álbuns", rota: "/albuns", icone: "fa-solid fa-compact-disc" },
    { label: "Músicas", rota: "/musicas", icone: "fa-solid fa-music" },
    { label: "Gêneros", rota: "/generos", icone: "fa-solid fa-sliders" },
];

function navegarParaVybeMusic(rota: string) {
    const destino = gerarUrlComSso(`${MUSIC_FRONT_URL}${rota}`);
    const emIframe = window.self !== window.top;

    if (emIframe) {
        window.parent.postMessage({ type: "CLOSE_MODAL", targetUrl: destino }, "*");
        try {
            if (window.top) {
                window.top.location.href = destino;
            }
        } catch {
            // Caso cross-origin bloqueie window.top, o postMessage fecha o modal no parent
        }
        return;
    }

    window.location.href = destino;
}

function MenuLateral() {
    const [isAdmin, setIsAdmin] = useState(ehAdministrador);

    useEffect(() => {
        function atualizarPermissao() {
            setIsAdmin(ehAdministrador());
        }

        window.addEventListener("usuarioAtualizado", atualizarPermissao);
        return () => {
            window.removeEventListener("usuarioAtualizado", atualizarPermissao);
        };
    }, []);

    return (
        <aside className="menu-lateral">
            <div className="logo-marca">
                <LogoVybeMusic tamanho="sidebar" />
            </div>

            <nav className="menu-navegacao" aria-label="Navegação principal Vybe Music">
                {LINKS_VYBE_MUSIC.map((item) => (
                    <button
                        key={item.rota}
                        type="button"
                        className="menu-link-externo"
                        title={`Ir para ${item.label} no Vybe Music`}
                        onClick={() => navegarParaVybeMusic(item.rota)}
                    >
                        <span className="menu-item-conteudo">
                            <i className={item.icone}></i>
                            <span>{item.label}</span>
                        </span>
                        <i
                            className="fa-solid fa-arrow-up-right-from-square menu-badge-externo"
                            aria-hidden="true"
                        ></i>
                    </button>
                ))}

                <div className="menu-divisor" />
                <div className="menu-secao-titulo">Shows &amp; Letras</div>

                <NavLink
                    to="/shows"
                    className={({ isActive }) => (isActive ? "ativo" : "")}
                >
                    <span className="menu-item-conteudo">
                        <i className="fa-solid fa-calendar-days"></i>
                        <span>Shows &amp; Eventos</span>
                    </span>
                </NavLink>

                {isAdmin && (
                    <>
                        <NavLink
                            to="/gerenciar/shows"
                            className={({ isActive }) => (isActive ? "ativo" : "")}
                        >
                            <span className="menu-item-conteudo">
                                <i className="fa-solid fa-ticket"></i>
                                <span>Gerenciar Shows</span>
                            </span>
                        </NavLink>

                        <NavLink
                            to="/gerenciar/letras"
                            className={({ isActive }) => (isActive ? "ativo" : "")}
                        >
                            <span className="menu-item-conteudo">
                                <i className="fa-solid fa-file-lines"></i>
                                <span>Gerenciar Letras</span>
                            </span>
                        </NavLink>
                    </>
                )}
            </nav>

            <footer className="rodape-sidebar">
                <span>Vybe Music</span>
                <small>Shows &amp; Letras • Eventos</small>
            </footer>
        </aside>
    );
}

export default MenuLateral;

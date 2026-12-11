import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listarAlbuns } from "../../api/albuns";
import { listarArtistas } from "../../api/artistas";
import { listarGeneros } from "../../api/generos";
import { listarMusicas } from "../../api/musicas";
import CardAlbum from "../../components/CardAlbum";
import CardArtista from "../../components/CardArtista";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { usePlayer } from "../../contexts/PlayerContext";
import { extrairMensagemErro, formatarDuracaoTimeOnly } from "../../services/formatadores";
import type { Album } from "../../types/album";
import type { Artista } from "../../types/artista";
import type { Genero } from "../../types/genero";
import type { Musica } from "../../types/musica";
import "./Home.css";

function Home() {
    const { musicaAtual, tocando, tocarMusica, tocarAlbum } = usePlayer();

    const [artistas, setArtistas] = useState<Artista[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);

    const [totais, setTotais] = useState({
        artistas: 0,
        albuns: 0,
        musicas: 0,
        generos: 0,
    });

    const [avisosErro, setAvisosErro] = useState<string[]>([]);
    const [generoSelecionado, setGeneroSelecionado] = useState<number>(0);
    const [busca, setBusca] = useState("");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        async function carregarDashboard() {
            setCarregando(true);
            const erros: string[] = [];

            const [resArtistas, resAlbuns, resMusicas, resGeneros] =
                await Promise.allSettled([
                    listarArtistas(1, 50),
                    listarAlbuns(1, 50),
                    listarMusicas(1, 50),
                    listarGeneros(),
                ]);

            let totalArtistas = 0;
            let totalAlbuns = 0;
            let totalMusicas = 0;
            let totalGeneros = 0;

            if (resArtistas.status === "fulfilled") {
                setArtistas(resArtistas.value.items);
                totalArtistas = resArtistas.value.total;
            } else {
                erros.push(
                    `Artistas: ${extrairMensagemErro(resArtistas.reason, "Erro ao consultar /api/Artista.")}`
                );
            }

            if (resAlbuns.status === "fulfilled") {
                setAlbuns(resAlbuns.value.items);
                totalAlbuns = resAlbuns.value.total;
            } else {
                erros.push(
                    `Álbuns: ${extrairMensagemErro(resAlbuns.reason, "Erro ao consultar /api/Album.")}`
                );
            }

            if (resMusicas.status === "fulfilled") {
                setMusicas(resMusicas.value.items);
                totalMusicas = resMusicas.value.total;
            } else {
                erros.push(
                    `Músicas: ${extrairMensagemErro(resMusicas.reason, "Erro ao consultar /api/Musica.")}`
                );
            }

            if (resGeneros.status === "fulfilled") {
                setGeneros(resGeneros.value);
                totalGeneros = resGeneros.value.length;
            } else {
                erros.push(
                    `Gêneros: ${extrairMensagemErro(resGeneros.reason, "Erro ao consultar /api/Genero.")}`
                );
            }

            setTotais({
                artistas: totalArtistas,
                albuns: totalAlbuns,
                musicas: totalMusicas,
                generos: totalGeneros,
            });
            setAvisosErro(erros);
            setCarregando(false);
        }

        carregarDashboard();
    }, []);

    const termo = busca.trim().toLowerCase();

    const artistasFiltrados = useMemo(() => {
        if (!termo) return artistas;
        return artistas.filter((a) => a.nome.toLowerCase().includes(termo));
    }, [artistas, termo]);

    const albunsFiltrados = useMemo(() => {
        if (!termo) return albuns;
        return albuns.filter(
            (album) =>
                (album.titulo || "").toLowerCase().includes(termo) ||
                (album.artista?.nome || "").toLowerCase().includes(termo)
        );
    }, [albuns, termo]);

    const musicasFiltradas = useMemo(() => {
        return musicas.filter((musica) => {
            const bateGenero =
                generoSelecionado === 0 || musica.idGenero === generoSelecionado;

            const bateBusca =
                !termo ||
                (musica.titulo || "").toLowerCase().includes(termo) ||
                (musica.artista?.nome || "").toLowerCase().includes(termo) ||
                (musica.album?.titulo || "").toLowerCase().includes(termo) ||
                (musica.genero?.nome || "").toLowerCase().includes(termo);

            return bateGenero && bateBusca;
        });
    }, [musicas, generoSelecionado, termo]);

    const albumDestaque = albuns[0] ?? null;
    const artistaDestaque = artistas[0] ?? null;
    const imagemHero = albumDestaque?.imagemURL || artistaDestaque?.imagemURL || null;

    function obterNomeGenero(musica: Musica): string | null {
        if (musica.genero?.nome) return musica.genero.nome;
        const encontrado = generos.find((g) => g.idGenero === musica.idGenero);
        return encontrado?.nome || null;
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="campo-pesquisa">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input
                            type="search"
                            placeholder="Buscar artistas, álbuns ou músicas..."
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    </div>

                    <MenuUsuario />
                </header>

                {avisosErro.length > 0 && (
                    <div className="aviso-api-erro aviso-home">
                        <i className="fa-solid fa-triangle-exclamation"></i>
                        <div>
                            <strong>Alguns recursos da API retornaram erro:</strong>
                            <ul>
                                {avisosErro.map((msg) => (
                                    <li key={msg}>{msg}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {/* DESTAQUE */}
                <section
                    className="album-destaque"
                    style={{
                        backgroundImage: imagemHero
                            ? `linear-gradient(to right, #070812 24%, rgba(7, 8, 18, 0.55) 100%), url("${imagemHero}")`
                            : "linear-gradient(135deg, #181B34 0%, #0F1123 100%)",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    {albumDestaque ? (
                        <div className="informacoes-destaque">
                            <p className="subtitulo-destaque">
                                <span>Álbum em destaque</span>
                                <span> • </span>
                                {albumDestaque.anoLancamento}
                            </p>

                            <h1>{albumDestaque.titulo || "Álbum em Destaque"}</h1>

                            <p className="artista-destaque">
                                Por {albumDestaque.artista?.nome || "Artista do catálogo"}
                            </p>

                            <div className="botoes-destaque">
                                <button
                                    type="button"
                                    className="botao-rosa"
                                    onClick={() => void tocarAlbum(albumDestaque)}
                                >
                                    <i className="fa-solid fa-play"></i>
                                    Tocar Álbum
                                </button>

                                <Link
                                    to={`/albuns/${albumDestaque.idAlbum}`}
                                    className="botao-escuro"
                                >
                                    <i className="fa-solid fa-compact-disc"></i>
                                    Ver faixas
                                </Link>
                            </div>
                        </div>
                    ) : artistaDestaque ? (
                        <div className="informacoes-destaque">
                            <p className="subtitulo-destaque">
                                <span>Artista em destaque</span>
                            </p>

                            <h1>{artistaDestaque.nome}</h1>

                            <p className="artista-destaque">
                                Explore a discografia e os lançamentos no Vybe Music.
                            </p>

                            <div className="botoes-destaque">
                                <Link
                                    to={`/artistas/${artistaDestaque.idArtista}`}
                                    className="botao-rosa"
                                >
                                    <i className="fa-solid fa-microphone-lines"></i>
                                    Ver artista
                                </Link>

                                <Link to="/albuns" className="botao-escuro">
                                    <i className="fa-solid fa-compact-disc"></i>
                                    Ver álbuns
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="informacoes-destaque">
                            <p className="subtitulo-destaque">
                                <span>Vybe Music</span>
                            </p>
                            <h1>Seu catálogo musical</h1>
                            <p className="artista-destaque">
                                Cadastre artistas, álbuns, gêneros e faixas para começar.
                            </p>
                            <div className="botoes-destaque">
                                <Link to="/artistas" className="botao-rosa">
                                    <i className="fa-solid fa-plus"></i>
                                    Cadastrar artista
                                </Link>
                            </div>
                        </div>
                    )}
                </section>

                {/* MÉTRICAS RÁPIDAS */}
                <section className="metricas-grid">
                    <Link to="/artistas" className="metrica-card">
                        <div className="metrica-icone">
                            <i className="fa-solid fa-microphone-lines"></i>
                        </div>
                        <div>
                            <strong>{totais.artistas}</strong>
                            <span>Artistas</span>
                        </div>
                    </Link>

                    <Link to="/albuns" className="metrica-card">
                        <div className="metrica-icone">
                            <i className="fa-solid fa-compact-disc"></i>
                        </div>
                        <div>
                            <strong>{totais.albuns}</strong>
                            <span>Álbuns</span>
                        </div>
                    </Link>

                    <Link to="/musicas" className="metrica-card">
                        <div className="metrica-icone">
                            <i className="fa-solid fa-music"></i>
                        </div>
                        <div>
                            <strong>{totais.musicas}</strong>
                            <span>Músicas</span>
                        </div>
                    </Link>

                    <Link to="/generos" className="metrica-card">
                        <div className="metrica-icone">
                            <i className="fa-solid fa-sliders"></i>
                        </div>
                        <div>
                            <strong>{totais.generos}</strong>
                            <span>Gêneros</span>
                        </div>
                    </Link>
                </section>

                {/* FILTRO DE GÊNEROS */}
                <section className="filtro-generos">
                    <h2>Estilos</h2>
                    <button
                        className={generoSelecionado === 0 ? "selecionado" : ""}
                        type="button"
                        onClick={() => setGeneroSelecionado(0)}
                    >
                        <i className="fa-solid fa-border-all"></i> Todos
                    </button>

                    {generos.map((genero) => (
                        <button
                            key={genero.idGenero}
                            type="button"
                            className={
                                generoSelecionado === genero.idGenero ? "selecionado" : ""
                            }
                            onClick={() => setGeneroSelecionado(genero.idGenero)}
                        >
                            {genero.nome || "Sem nome"}
                        </button>
                    ))}
                </section>

                {/* ARTISTAS EM DESTAQUE */}
                <section className="secao-catalogo">
                    <div className="titulo-secao">
                        <h2>Artistas em destaque</h2>
                        <Link to="/artistas">
                            Ver todos <i className="fa-solid fa-arrow-right"></i>
                        </Link>
                    </div>

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando artistas...</p>
                    ) : artistasFiltrados.length === 0 ? (
                        <p className="mensagem-vazia">Nenhum artista encontrado.</p>
                    ) : (
                        <div className="lista-artistas">
                            {artistasFiltrados.slice(0, 6).map((artista) => (
                                <CardArtista key={artista.idArtista} artista={artista} />
                            ))}
                        </div>
                    )}
                </section>

                {/* ÁLBUNS RECENTES */}
                <section className="secao-catalogo">
                    <div className="titulo-secao">
                        <h2>Álbuns no catálogo</h2>
                        <Link to="/albuns">
                            Ver todos <i className="fa-solid fa-arrow-right"></i>
                        </Link>
                    </div>

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando álbuns...</p>
                    ) : albunsFiltrados.length === 0 ? (
                        <p className="mensagem-vazia">Nenhum álbum encontrado.</p>
                    ) : (
                        <div className="lista-recentes">
                            {albunsFiltrados.slice(0, 6).map((album) => (
                                <CardAlbum key={album.idAlbum} album={album} />
                            ))}
                        </div>
                    )}
                </section>

                {/* MÚSICAS */}
                <section className="secao-catalogo">
                    <div className="titulo-secao">
                        <h2>Músicas</h2>
                        <Link to="/musicas">
                            Gerenciar músicas <i className="fa-solid fa-arrow-right"></i>
                        </Link>
                    </div>

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando músicas...</p>
                    ) : musicasFiltradas.length === 0 ? (
                        <p className="mensagem-vazia">Nenhuma música encontrada.</p>
                    ) : (
                        <div className="lista-musicas-home">
                            {musicasFiltradas.slice(0, 20).map((musica, index) => {
                                const estaTocando =
                                    musicaAtual?.idMusica === musica.idMusica;
                                const nomeGenero = obterNomeGenero(musica);

                                return (
                                    <div
                                        className={`faixa-home ${estaTocando ? "tocando-agora" : ""}`}
                                        key={musica.idMusica}
                                        onClick={() =>
                                            void tocarMusica(musica, musicasFiltradas)
                                        }
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                void tocarMusica(musica, musicasFiltradas);
                                            }
                                        }}
                                    >
                                        <div className="faixa-esquerda">
                                            <button
                                                type="button"
                                                className={`btn-play-faixa ${estaTocando ? "ativo" : ""}`}
                                                aria-label={
                                                    estaTocando && tocando
                                                        ? `Pausar ${musica.titulo || "música"}`
                                                        : `Tocar ${musica.titulo || "música"}`
                                                }
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    void tocarMusica(musica, musicasFiltradas);
                                                }}
                                            >
                                                <i
                                                    className={
                                                        estaTocando && tocando
                                                            ? "fa-solid fa-pause"
                                                            : "fa-solid fa-play"
                                                    }
                                                ></i>
                                            </button>

                                            <span className="faixa-indice">
                                                {estaTocando && tocando ? (
                                                    <span className="equalizador-animado" aria-hidden="true">
                                                        <span></span>
                                                        <span></span>
                                                        <span></span>
                                                    </span>
                                                ) : (
                                                    index + 1
                                                )}
                                            </span>

                                            <div>
                                                <h3 className="faixa-titulo-texto">
                                                    {musica.titulo || "Sem título"}
                                                </h3>
                                                <small>
                                                    {musica.artista?.nome || "Artista"} •{" "}
                                                    {musica.album?.titulo || "Álbum"}
                                                </small>
                                            </div>
                                        </div>

                                        <div className="faixa-direita">
                                            {nomeGenero && (
                                                <span className="tag-genero-badge">
                                                    {nomeGenero}
                                                </span>
                                            )}
                                            <span className="duracao-faixa">
                                                {formatarDuracaoTimeOnly(musica.duracao)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default Home;

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { buscarAlbumPorId } from "../../api/albuns";
import { listarMusicasPorAlbum } from "../../api/musicas";
import ImagemFallback from "../../components/ImagemFallback";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { usePlayer } from "../../contexts/PlayerContext";
import { extrairMensagemErro, formatarDuracaoTimeOnly } from "../../services/formatadores";
import type { Album } from "../../types/album";
import type { Musica } from "../../types/musica";
import "../Artistas/ArtistaDetalhes.css";
import "./AlbumDetalhes.css";

function AlbumDetalhes() {
    const { id } = useParams();
    const idAlbum = Number(id);
    const idValido = Number.isInteger(idAlbum) && idAlbum > 0;

    const { musicaAtual, tocando, tocarMusica, tocarLista, alternarPlayPause } =
        usePlayer();

    const [album, setAlbum] = useState<Album | null>(null);
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [carregando, setCarregando] = useState(idValido);
    const [erro, setErro] = useState(idValido ? "" : "Álbum inválido.");

    useEffect(() => {
        if (!idValido) return;

        async function carregarDetalhes() {
            setCarregando(true);
            setErro("");

            try {
                const [dadosAlbum, dadosMusicas] = await Promise.all([
                    buscarAlbumPorId(idAlbum),
                    listarMusicasPorAlbum(idAlbum),
                ]);

                const faixasEnriquecidas = [...dadosMusicas]
                    .sort((a, b) => a.idMusica - b.idMusica)
                    .map((faixa) => ({
                        ...faixa,
                        album: faixa.album ?? dadosAlbum,
                        artista: faixa.artista ?? dadosAlbum.artista ?? null,
                    }));

                setAlbum(dadosAlbum);
                setMusicas(faixasEnriquecidas);
            } catch (err) {
                setErro(
                    extrairMensagemErro(err, "Não foi possível carregar os detalhes do álbum.")
                );
            } finally {
                setCarregando(false);
            }
        }

        carregarDetalhes();
    }, [idAlbum, idValido]);

    const albumEmReproducao = musicaAtual?.idAlbum === idAlbum;

    function aoTocarAlbumCompleto() {
        if (albumEmReproducao) {
            void alternarPlayPause();
        } else {
            void tocarLista(musicas, 0);
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Detalhes do Álbum</h1>
                        <p>Informações da obra e lista completa de faixas.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <div className="voltar-barra">
                    <Link to="/albuns" className="botao-escuro">
                        <i className="fa-solid fa-arrow-left"></i>
                        Voltar para Álbuns
                    </Link>
                </div>

                {carregando && <p className="mensagem-vazia">Carregando álbum...</p>}
                {!carregando && erro && <p className="mensagem-vazia">{erro}</p>}

                {!carregando && !erro && album && (
                    <>
                        <section className="detalhes-entidade">
                            <div className="capa-entidade">
                                <ImagemFallback
                                    src={album.imagemURL}
                                    alt={album.titulo || "Álbum"}
                                    icone="fa-solid fa-compact-disc"
                                    textoFallback="Sem capa"
                                />
                            </div>

                            <div className="informacoes-entidade">
                                <span className="etiqueta-entidade">Álbum</span>
                                <h1>{album.titulo || "Sem título"}</h1>

                                <div className="acoes-album-detalhe">
                                    <button
                                        type="button"
                                        className="botao-tocar-album"
                                        disabled={musicas.length === 0}
                                        onClick={aoTocarAlbumCompleto}
                                    >
                                        <i
                                            className={
                                                albumEmReproducao && tocando
                                                    ? "fa-solid fa-pause"
                                                    : "fa-solid fa-play"
                                            }
                                        ></i>
                                        {albumEmReproducao && tocando
                                            ? "Pausar Álbum"
                                            : "Tocar Álbum"}
                                    </button>
                                </div>

                                <div className="dados-entidade">
                                    <div>
                                        <p>Artista</p>
                                        <h2>
                                            <Link to={`/artistas/${album.idArtista}`}>
                                                {album.artista?.nome || `Artista #${album.idArtista}`}
                                            </Link>
                                        </h2>
                                    </div>

                                    <div>
                                        <p>Ano de Lançamento</p>
                                        <h2>{album.anoLancamento}</h2>
                                    </div>

                                    <div>
                                        <p>Total de Faixas</p>
                                        <h2>{musicas.length}</h2>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="secao-card">
                            <div className="cabecalho-faixas">
                                <h2>Faixas do Álbum</h2>
                                <Link to="/musicas" className="botao-rosa">
                                    <i className="fa-solid fa-plus"></i>
                                    Gerenciar Músicas
                                </Link>
                            </div>

                            {musicas.length === 0 ? (
                                <p className="mensagem-vazia">
                                    Nenhuma música cadastrada neste álbum.
                                </p>
                            ) : (
                                <div className="tabela-padrao">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th></th>
                                                <th>#</th>
                                                <th>Título</th>
                                                <th>Artista</th>
                                                <th>Gênero</th>
                                                <th>Duração</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {musicas.map((musica, idx) => {
                                                const estaTocando =
                                                    musicaAtual?.idMusica === musica.idMusica;

                                                return (
                                                <tr
                                                    key={musica.idMusica}
                                                    className={estaTocando ? "tocando-agora" : ""}
                                                >
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className={`btn-play-faixa ${estaTocando ? "ativo" : ""}`}
                                                            title={
                                                                estaTocando && tocando
                                                                    ? "Pausar"
                                                                    : "Tocar faixa"
                                                            }
                                                            onClick={() =>
                                                                void tocarMusica(musica, musicas)
                                                            }
                                                        >
                                                            <i
                                                                className={
                                                                    estaTocando && tocando
                                                                        ? "fa-solid fa-pause"
                                                                        : "fa-solid fa-play"
                                                                }
                                                            ></i>
                                                        </button>
                                                    </td>
                                                    <td>
                                                        {estaTocando && tocando ? (
                                                            <span
                                                                className="equalizador-animado"
                                                                aria-hidden="true"
                                                            >
                                                                <span></span>
                                                                <span></span>
                                                                <span></span>
                                                            </span>
                                                        ) : (
                                                            idx + 1
                                                        )}
                                                    </td>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="botao-titulo-faixa"
                                                            onClick={() =>
                                                                void tocarMusica(musica, musicas)
                                                            }
                                                        >
                                                            {musica.titulo || "Sem título"}
                                                        </button>
                                                    </td>
                                                    <td>
                                                        <Link to={`/artistas/${musica.idArtista}`}>
                                                            {musica.artista?.nome ||
                                                                album.artista?.nome ||
                                                                "-"}
                                                        </Link>
                                                    </td>
                                                    <td>
                                                        <span className="tag-genero-badge">
                                                            {musica.genero?.nome || "-"}
                                                        </span>
                                                    </td>
                                                    <td>{formatarDuracaoTimeOnly(musica.duracao)}</td>
                                                </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default AlbumDetalhes;

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { listarAlbunsPorArtista } from "../../api/albuns";
import { buscarArtistaPorId } from "../../api/artistas";
import { listarMusicasPorArtista } from "../../api/musicas";
import CardAlbum from "../../components/CardAlbum";
import ImagemFallback from "../../components/ImagemFallback";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { usePlayer } from "../../contexts/PlayerContext";
import { extrairMensagemErro, formatarDuracaoTimeOnly } from "../../services/formatadores";
import type { Album } from "../../types/album";
import type { Artista } from "../../types/artista";
import type { Musica } from "../../types/musica";
import "./ArtistaDetalhes.css";

function ArtistaDetalhes() {
    const { id } = useParams();
    const idArtista = Number(id);
    const idValido = Number.isInteger(idArtista) && idArtista > 0;
    const { musicaAtual, tocando, tocarMusica } = usePlayer();

    const [artista, setArtista] = useState<Artista | null>(null);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [carregando, setCarregando] = useState(idValido);
    const [erro, setErro] = useState(idValido ? "" : "Artista inválido.");

    useEffect(() => {
        if (!idValido) return;

        async function carregarDetalhes() {
            setCarregando(true);
            setErro("");

            try {
                const [dadosArtista, dadosAlbuns, dadosMusicas] = await Promise.all([
                    buscarArtistaPorId(idArtista),
                    listarAlbunsPorArtista(idArtista),
                    listarMusicasPorArtista(idArtista),
                ]);

                setArtista(dadosArtista);
                setAlbuns(dadosAlbuns);
                setMusicas(dadosMusicas);
            } catch (err) {
                setErro(
                    extrairMensagemErro(err, "Não foi possível carregar os detalhes do artista.")
                );
            } finally {
                setCarregando(false);
            }
        }

        carregarDetalhes();
    }, [idArtista, idValido]);

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Detalhes do Artista</h1>
                        <p>Discografia completa, álbuns e faixas vinculadas.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <div className="voltar-barra">
                    <Link to="/artistas" className="botao-escuro">
                        <i className="fa-solid fa-arrow-left"></i>
                        Voltar para Artistas
                    </Link>
                </div>

                {carregando && <p className="mensagem-vazia">Carregando artista...</p>}
                {!carregando && erro && <p className="mensagem-vazia">{erro}</p>}

                {!carregando && !erro && artista && (
                    <>
                        <section className="detalhes-entidade">
                            <div className="capa-entidade redonda">
                                <ImagemFallback
                                    src={artista.imagemURL}
                                    alt={artista.nome}
                                    icone="fa-solid fa-microphone-lines"
                                    textoFallback="Sem foto"
                                />
                            </div>

                            <div className="informacoes-entidade">
                                <span className="etiqueta-entidade">Artista</span>
                                <h1>{artista.nome}</h1>

                                <div className="dados-entidade">
                                    <div>
                                        <p>Álbuns lançados</p>
                                        <h2>{albuns.length}</h2>
                                    </div>

                                    <div>
                                        <p>Músicas cadastradas</p>
                                        <h2>{musicas.length}</h2>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="secao-card">
                            <h2>Álbuns do Artista</h2>
                            {albuns.length === 0 ? (
                                <p className="mensagem-vazia">
                                    Nenhum álbum cadastrado para este artista.
                                </p>
                            ) : (
                                <div className="lista-albuns-detalhe">
                                    {albuns.map((album) => (
                                        <CardAlbum key={album.idAlbum} album={album} />
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="secao-card">
                            <h2>Músicas do Artista</h2>
                            {musicas.length === 0 ? (
                                <p className="mensagem-vazia">
                                    Nenhuma música cadastrada para este artista.
                                </p>
                            ) : (
                                <div className="tabela-padrao">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th></th>
                                                <th>#</th>
                                                <th>Título</th>
                                                <th>Álbum</th>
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
                                                    <td>{musica.titulo || "Sem título"}</td>
                                                    <td>
                                                        <Link to={`/albuns/${musica.idAlbum}`}>
                                                            {musica.album?.titulo || `Álbum #${musica.idAlbum}`}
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

export default ArtistaDetalhes;

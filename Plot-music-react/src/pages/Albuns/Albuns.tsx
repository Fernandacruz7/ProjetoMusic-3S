import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
    cadastrarAlbum,
    editarAlbum,
    excluirAlbum,
    listarAlbuns,
} from "../../api/albuns";
import { listarArtistas } from "../../api/artistas";
import ImagemFallback from "../../components/ImagemFallback";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { usePlayer } from "../../contexts/PlayerContext";
import { extrairMensagemErro } from "../../services/formatadores";
import { notificarErro, notificarSucesso } from "../../services/toastService";
import type { Album } from "../../types/album";
import type { Artista } from "../../types/artista";
import "./Albuns.css";

function Albuns() {
    const anoAtual = new Date().getFullYear();
    const { musicaAtual, tocando, tocarAlbum, alternarPlayPause } = usePlayer();

    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [artistas, setArtistas] = useState<Artista[]>([]);
    const [total, setTotal] = useState(0);
    const [pagina, setPagina] = useState(1);
    const tamanhoPagina = 12;

    const [busca, setBusca] = useState("");
    const [filtroArtista, setFiltroArtista] = useState<string>("");
    const [carregando, setCarregando] = useState(true);
    const [erroLista, setErroLista] = useState("");
    const [salvando, setSalvando] = useState(false);

    // Formulário
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [titulo, setTitulo] = useState("");
    const [anoLancamento, setAnoLancamento] = useState(String(anoAtual));
    const [idArtista, setIdArtista] = useState<string>("");
    const [modoImagem, setModoImagem] = useState<"arquivo" | "url">("url");
    const [imagemURL, setImagemURL] = useState("");
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);

    const previewArquivo = useMemo(
        () => (arquivoImagem ? URL.createObjectURL(arquivoImagem) : null),
        [arquivoImagem]
    );

    const carregarAlbuns = useCallback(async () => {
        setCarregando(true);
        setErroLista("");
        try {
            const resposta = await listarAlbuns(pagina, tamanhoPagina, busca);
            setAlbuns(resposta.items);
            setTotal(resposta.total);
        } catch (erro) {
            const msg = extrairMensagemErro(erro, "Não foi possível carregar os álbuns.");
            setErroLista(msg);
            notificarErro(msg);
        } finally {
            setCarregando(false);
        }
    }, [pagina, busca]);

    useEffect(() => {
        async function iniciar() {
            await carregarAlbuns();
        }
        void iniciar();
    }, [carregarAlbuns]);

    useEffect(() => {
        async function carregarArtistasSelect() {
            try {
                const resposta = await listarArtistas(1, 100);
                setArtistas(resposta.items);
            } catch (erro) {
                notificarErro(
                    extrairMensagemErro(erro, "Não foi possível carregar a lista de artistas.")
                );
            }
        }

        carregarArtistasSelect();
    }, []);

    useEffect(() => {
        return () => {
            if (previewArquivo) URL.revokeObjectURL(previewArquivo);
        };
    }, [previewArquivo]);

    function limparFormulario() {
        setIdEdicao(null);
        setTitulo("");
        setAnoLancamento(String(anoAtual));
        setIdArtista("");
        setModoImagem("url");
        setImagemURL("");
        setArquivoImagem(null);

        const inputCapa = document.getElementById("capa-album") as HTMLInputElement | null;
        if (inputCapa) inputCapa.value = "";
    }

    function selecionarAlbum(album: Album) {
        setIdEdicao(album.idAlbum);
        setTitulo(album.titulo || "");
        setAnoLancamento(String(album.anoLancamento));
        setIdArtista(String(album.idArtista));
        setArquivoImagem(null);
        setModoImagem("url");
        setImagemURL(album.imagemURL || "");

        const inputCapa = document.getElementById("capa-album") as HTMLInputElement | null;
        if (inputCapa) inputCapa.value = "";

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarAlbum(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;

        const anoNum = Number(anoLancamento);
        if (!Number.isInteger(anoNum) || anoNum < 1 || anoNum > anoAtual) {
            notificarErro(`Informe um ano de lançamento válido (entre 1 e ${anoAtual}).`);
            return;
        }

        const artistaNum = Number(idArtista);
        if (!artistaNum) {
            notificarErro("Selecione um artista.");
            return;
        }

        const dados = new FormData();
        dados.append("Titulo", titulo.trim());
        dados.append("AnoLancamento", String(anoNum));
        dados.append("IdArtista", String(artistaNum));

        if (modoImagem === "arquivo" && arquivoImagem) {
            dados.append("ArquivoImagem", arquivoImagem);
        } else if (modoImagem === "url" && imagemURL.trim()) {
            dados.append("ImagemURL", imagemURL.trim());
        }

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarAlbum(dados);
                notificarSucesso("Álbum cadastrado com sucesso!");
            } else {
                await editarAlbum(idEdicao, dados);
                notificarSucesso("Álbum atualizado com sucesso!");
            }

            limparFormulario();
            await carregarAlbuns();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível salvar o álbum."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerAlbum(album: Album) {
        const confirmar = window.confirm(
            `Deseja realmente excluir o álbum "${album.titulo || "Sem título"}"? Todas as músicas vinculadas também serão removidas.`
        );
        if (!confirmar) return;

        try {
            await excluirAlbum(album.idAlbum);
            if (idEdicao === album.idAlbum) {
                limparFormulario();
            }
            notificarSucesso("Álbum excluído com sucesso!");
            await carregarAlbuns();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível excluir o álbum."));
        }
    }

    const previewAtual =
        modoImagem === "arquivo" ? previewArquivo : imagemURL.trim() || null;

    const artistaPreview = artistas.find((a) => String(a.idArtista) === idArtista);

    const albunsVisiveis = filtroArtista
        ? albuns.filter((a) => String(a.idArtista) === filtroArtista)
        : albuns;

    const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal pagina-albuns">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Álbuns</h1>
                        <p>Explore as capas em destaque, visualize faixas e cadastre novos álbuns.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="secao-card">
                    <h2>Álbuns Cadastrados</h2>

                    <div className="filtros-barra">
                        <div className="pesquisa-tabela">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                placeholder="Buscar álbum por título..."
                                value={busca}
                                onChange={(e) => {
                                    setBusca(e.target.value);
                                    setPagina(1);
                                }}
                            />
                        </div>

                        <div className="filtro-select">
                            <label htmlFor="filtro-artista-album">Filtrar por artista</label>
                            <select
                                id="filtro-artista-album"
                                value={filtroArtista}
                                onChange={(e) => setFiltroArtista(e.target.value)}
                            >
                                <option value="">Todos</option>
                                {artistas.map((artista) => (
                                    <option key={artista.idArtista} value={artista.idArtista}>
                                        {artista.nome}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {erroLista && (
                        <div className="aviso-api-erro">
                            <i className="fa-solid fa-triangle-exclamation"></i>
                            <span>{erroLista}</span>
                        </div>
                    )}

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando álbuns...</p>
                    ) : albunsVisiveis.length === 0 ? (
                        <p className="mensagem-vazia">Nenhum álbum encontrado.</p>
                    ) : (
                        <>
                            <div className="grid-albuns">
                                {albunsVisiveis.map((album) => {
                                    const albumTocando = musicaAtual?.idAlbum === album.idAlbum;
                                    return (
                                    <article className="album-card-lista" key={album.idAlbum}>
                                        <Link
                                            to={`/albuns/${album.idAlbum}`}
                                            className="album-card-capa"
                                        >
                                            <ImagemFallback
                                                src={album.imagemURL}
                                                alt={album.titulo || "Álbum"}
                                                icone="fa-solid fa-compact-disc"
                                                textoFallback="Sem capa"
                                            />
                                            <button
                                                type="button"
                                                className="card-hover-play"
                                                title={
                                                    albumTocando && tocando
                                                        ? "Pausar álbum"
                                                        : "Tocar álbum"
                                                }
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    if (albumTocando) {
                                                        void alternarPlayPause();
                                                    } else {
                                                        void tocarAlbum(album);
                                                    }
                                                }}
                                            >
                                                <i
                                                    className={
                                                        albumTocando && tocando
                                                            ? "fa-solid fa-pause"
                                                            : "fa-solid fa-play"
                                                    }
                                                ></i>
                                            </button>
                                        </Link>

                                        <div className="album-card-info">
                                            <Link to={`/albuns/${album.idAlbum}`}>
                                                <h3>{album.titulo || "Sem título"}</h3>
                                            </Link>
                                            <p>
                                                {album.artista?.nome || `Artista #${album.idArtista}`} •{" "}
                                                {album.anoLancamento}
                                            </p>

                                            <div className="album-card-acoes">
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title={
                                                        albumTocando && tocando
                                                            ? "Pausar álbum"
                                                            : "Tocar álbum"
                                                    }
                                                    onClick={() => {
                                                        if (albumTocando) {
                                                            void alternarPlayPause();
                                                        } else {
                                                            void tocarAlbum(album);
                                                        }
                                                    }}
                                                >
                                                    <i
                                                        className={
                                                            albumTocando && tocando
                                                                ? "fa-solid fa-pause"
                                                                : "fa-solid fa-play"
                                                        }
                                                    ></i>
                                                </button>
                                                <Link
                                                    to={`/albuns/${album.idAlbum}`}
                                                    className="botao-acao"
                                                    title="Ver faixas"
                                                >
                                                    <i className="fa-regular fa-eye"></i>
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Editar"
                                                    onClick={() => selecionarAlbum(album)}
                                                >
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Excluir"
                                                    onClick={() => removerAlbum(album)}
                                                >
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                    );
                                })}
                            </div>

                            <div className="paginacao">
                                <span>
                                    Página {pagina} de {totalPaginas} ({total} registro(s))
                                </span>
                                <div className="paginacao-botoes">
                                    <button
                                        type="button"
                                        disabled={pagina <= 1}
                                        onClick={() => setPagina((p) => p - 1)}
                                    >
                                        Anterior
                                    </button>
                                    <button
                                        type="button"
                                        disabled={pagina >= totalPaginas}
                                        onClick={() => setPagina((p) => p + 1)}
                                    >
                                        Próxima
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </section>

                <section className="secao-card">
                    <h2>{idEdicao === null ? "Cadastrar Álbum" : "Editar Álbum"}</h2>

                    <form className="formulario-grid" onSubmit={salvarAlbum}>
                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="titulo-album">Título do Álbum</label>
                                <input
                                    type="text"
                                    id="titulo-album"
                                    placeholder="Ex.: Cabeça Dinossauro"
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="artista-album">Artista</label>
                                <select
                                    id="artista-album"
                                    value={idArtista}
                                    onChange={(e) => setIdArtista(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione um artista</option>
                                    {artistas.map((artista) => (
                                        <option
                                            key={artista.idArtista}
                                            value={artista.idArtista}
                                        >
                                            {artista.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="ano-album">Ano de Lançamento</label>
                                <input
                                    type="number"
                                    id="ano-album"
                                    min={1}
                                    max={anoAtual}
                                    value={anoLancamento}
                                    onChange={(e) => setAnoLancamento(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label>Origem da Capa</label>
                                <div className="seletor-modo-imagem">
                                    <button
                                        type="button"
                                        className={modoImagem === "url" ? "ativo" : ""}
                                        onClick={() => {
                                            setModoImagem("url");
                                            setArquivoImagem(null);
                                        }}
                                    >
                                        <i className="fa-solid fa-link"></i> Informar URL
                                    </button>
                                    <button
                                        type="button"
                                        className={modoImagem === "arquivo" ? "ativo" : ""}
                                        onClick={() => {
                                            setModoImagem("arquivo");
                                            setImagemURL("");
                                        }}
                                    >
                                        <i className="fa-solid fa-upload"></i> Enviar Arquivo
                                    </button>
                                </div>
                            </div>

                            {modoImagem === "arquivo" ? (
                                <div className="campo-formulario">
                                    <label htmlFor="capa-album">Capa do Álbum</label>
                                    <label htmlFor="capa-album" className="campo-arquivo">
                                        <i className="fa-solid fa-download"></i>
                                        <span>
                                            {arquivoImagem
                                                ? arquivoImagem.name
                                                : "Selecione uma imagem (opcional)"}
                                        </span>
                                    </label>
                                    <input
                                        type="file"
                                        id="capa-album"
                                        accept="image/*"
                                        hidden
                                        onChange={(e) =>
                                            setArquivoImagem(e.target.files?.[0] || null)
                                        }
                                    />
                                </div>
                            ) : (
                                <div className="campo-formulario">
                                    <label htmlFor="url-album">URL da Capa (ImagemURL)</label>
                                    <input
                                        type="url"
                                        id="url-album"
                                        placeholder="https://exemplo.com/capa.jpg"
                                        value={imagemURL}
                                        onChange={(e) => setImagemURL(e.target.value)}
                                        maxLength={255}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="coluna-formulario coluna-preview-album">
                            <div className="campo-formulario">
                                <label>Pré-visualização do Card</label>
                                <div className="preview-album-card">
                                    <div className="preview-album-capa">
                                        <ImagemFallback
                                            key={previewAtual || "sem-preview-album"}
                                            src={previewAtual}
                                            alt={titulo || "Prévia da capa"}
                                            icone="fa-solid fa-compact-disc"
                                            textoFallback="Prévia da capa"
                                        />
                                    </div>
                                    <strong>{titulo.trim() || "Título do Álbum"}</strong>
                                    <span>
                                        {artistaPreview?.nome || "Artista"} •{" "}
                                        {anoLancamento || anoAtual}
                                    </span>
                                </div>
                            </div>

                            <div className="botoes-formulario">
                                <button
                                    type="button"
                                    className="botao-limpar"
                                    onClick={limparFormulario}
                                >
                                    Limpar
                                </button>

                                <button
                                    type="submit"
                                    className="botao-salvar"
                                    disabled={salvando}
                                >
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : "Salvar Álbum"}
                                </button>
                            </div>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default Albuns;

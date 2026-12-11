import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { listarAlbuns } from "../../api/albuns";
import { listarArtistas } from "../../api/artistas";
import { cadastrarGenero, listarGeneros } from "../../api/generos";
import {
    cadastrarMusica,
    editarMusica,
    excluirMusica,
    listarMusicas,
} from "../../api/musicas";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { usePlayer } from "../../contexts/PlayerContext";
import {
    duracaoParaInput,
    extrairMensagemErro,
    formatarDuracaoTimeOnly,
    normalizarParaTimeOnly,
} from "../../services/formatadores";
import { notificarErro, notificarSucesso } from "../../services/toastService";
import type { Album } from "../../types/album";
import type { Artista } from "../../types/artista";
import type { Genero } from "../../types/genero";
import type { Musica } from "../../types/musica";
import "./Musicas.css";

function Musicas() {
    const { musicaAtual, tocando, tocarMusica } = usePlayer();
    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [artistas, setArtistas] = useState<Artista[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);

    const [total, setTotal] = useState(0);
    const [pagina, setPagina] = useState(1);
    const tamanhoPagina = 24;

    const [busca, setBusca] = useState("");
    const [filtroGenero, setFiltroGenero] = useState("");
    const [filtroArtista, setFiltroArtista] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    // Formulário de música
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [titulo, setTitulo] = useState("");
    const [duracaoInput, setDuracaoInput] = useState("");
    const [idArtista, setIdArtista] = useState("");
    const [idAlbum, setIdAlbum] = useState("");
    const [idGenero, setIdGenero] = useState("");

    // Popup rápido de gênero (como no front-end de referência)
    const [popupGenero, setPopupGenero] = useState(false);
    const [nomeGeneroModal, setNomeGeneroModal] = useState("");
    const [descricaoGeneroModal, setDescricaoGeneroModal] = useState("");

    const carregarMusicas = useCallback(async () => {
        setCarregando(true);
        try {
            const resposta = await listarMusicas(pagina, tamanhoPagina, busca);
            setMusicas(resposta.items);
            setTotal(resposta.total);
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível carregar as músicas."));
        } finally {
            setCarregando(false);
        }
    }, [pagina, busca]);

    useEffect(() => {
        async function iniciar() {
            await carregarMusicas();
        }
        void iniciar();
    }, [carregarMusicas]);

    useEffect(() => {
        async function carregarDependencias() {
            const [resArtistas, resAlbuns, resGeneros] = await Promise.allSettled([
                listarArtistas(1, 100),
                listarAlbuns(1, 100),
                listarGeneros(),
            ]);

            if (resArtistas.status === "fulfilled") {
                setArtistas(resArtistas.value.items);
            } else {
                notificarErro(
                    extrairMensagemErro(resArtistas.reason, "Erro ao carregar artistas.")
                );
            }

            if (resAlbuns.status === "fulfilled") {
                setAlbuns(resAlbuns.value.items);
            } else {
                notificarErro(
                    extrairMensagemErro(resAlbuns.reason, "Erro ao carregar álbuns.")
                );
            }

            if (resGeneros.status === "fulfilled") {
                setGeneros(resGeneros.value);
            } else {
                notificarErro(
                    extrairMensagemErro(resGeneros.reason, "Erro ao carregar gêneros.")
                );
            }
        }

        carregarDependencias();
    }, []);

    function limparFormulario() {
        setIdEdicao(null);
        setTitulo("");
        setDuracaoInput("");
        setIdArtista("");
        setIdAlbum("");
        setIdGenero("");
    }

    function selecionarMusica(musica: Musica) {
        setIdEdicao(musica.idMusica);
        setTitulo(musica.titulo || "");
        setDuracaoInput(duracaoParaInput(musica.duracao));
        setIdArtista(String(musica.idArtista));
        setIdAlbum(String(musica.idAlbum));
        setIdGenero(String(musica.idGenero));
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function aoSelecionarAlbum(novoIdAlbum: string) {
        setIdAlbum(novoIdAlbum);
        const albumSelecionado = albuns.find((a) => String(a.idAlbum) === novoIdAlbum);
        if (albumSelecionado && !idArtista) {
            setIdArtista(String(albumSelecionado.idArtista));
        }
    }

    async function salvarMusica(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;

        const duracaoNormalizada = normalizarParaTimeOnly(duracaoInput);
        if (!duracaoNormalizada) {
            notificarErro(
                "Informe uma duração válida no formato mm:ss (ex.: 03:27) maior que zero."
            );
            return;
        }

        if (!idAlbum || !idArtista || !idGenero) {
            notificarErro("Selecione álbum, artista e gênero.");
            return;
        }

        const payload = {
            titulo: titulo.trim(),
            duracao: duracaoNormalizada,
            idAlbum: Number(idAlbum),
            idArtista: Number(idArtista),
            idGenero: Number(idGenero),
        };

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarMusica(payload);
                notificarSucesso("Música cadastrada com sucesso!");
            } else {
                await editarMusica(idEdicao, payload);
                notificarSucesso("Música atualizada com sucesso!");
            }

            limparFormulario();
            await carregarMusicas();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível salvar a música."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerMusica(musica: Musica) {
        const confirmar = window.confirm(
            `Deseja realmente excluir a música "${musica.titulo || "Sem título"}"?`
        );
        if (!confirmar) return;

        try {
            await excluirMusica(musica.idMusica);
            if (idEdicao === musica.idMusica) {
                limparFormulario();
            }
            notificarSucesso("Música excluída com sucesso!");
            await carregarMusicas();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível excluir a música."));
        }
    }

    async function salvarGeneroRapido(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!nomeGeneroModal.trim()) return;

        try {
            const criado = await cadastrarGenero({
                nome: nomeGeneroModal.trim(),
                descricao: descricaoGeneroModal.trim() || null,
            });
            const atualizados = await listarGeneros();
            setGeneros(atualizados);
            setIdGenero(String(criado.idGenero));
            setNomeGeneroModal("");
            setDescricaoGeneroModal("");
            setPopupGenero(false);
            notificarSucesso("Gênero cadastrado com sucesso!");
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível cadastrar o gênero."));
        }
    }

    const albunsDisponiveis = idArtista
        ? albuns.filter((a) => String(a.idArtista) === idArtista)
        : albuns;

    const musicasFiltradas = musicas.filter((musica) => {
        const bateGenero = !filtroGenero || String(musica.idGenero) === filtroGenero;
        const bateArtista = !filtroArtista || String(musica.idArtista) === filtroArtista;
        return bateGenero && bateArtista;
    });

    const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal pagina-musicas">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Músicas</h1>
                        <p>Cadastre, edite, filtre e organize todas as faixas do catálogo.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="secao-card">
                    <h2>{idEdicao === null ? "Cadastrar Música" : "Editar Música"}</h2>

                    <form className="formulario-grid" onSubmit={salvarMusica}>
                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="titulo-musica">Título da Música</label>
                                <input
                                    type="text"
                                    id="titulo-musica"
                                    placeholder="Ex.: Homem Primata"
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="duracao-musica">Duração (mm:ss ou hh:mm:ss)</label>
                                <input
                                    type="text"
                                    id="duracao-musica"
                                    placeholder="Ex.: 03:27"
                                    value={duracaoInput}
                                    onChange={(e) => setDuracaoInput(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="artista-musica">Artista</label>
                                <select
                                    id="artista-musica"
                                    value={idArtista}
                                    onChange={(e) => {
                                        const novoArtista = e.target.value;
                                        setIdArtista(novoArtista);
                                        if (
                                            idAlbum &&
                                            novoArtista &&
                                            !albuns.some(
                                                (a) =>
                                                    String(a.idAlbum) === idAlbum &&
                                                    String(a.idArtista) === novoArtista
                                            )
                                        ) {
                                            setIdAlbum("");
                                        }
                                    }}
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
                        </div>

                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="album-musica">Álbum</label>
                                <select
                                    id="album-musica"
                                    value={idAlbum}
                                    onChange={(e) => aoSelecionarAlbum(e.target.value)}
                                    required
                                >
                                    <option value="">
                                        {albunsDisponiveis.length === 0
                                            ? "Nenhum álbum disponível para este artista"
                                            : "Selecione um álbum"}
                                    </option>
                                    {albunsDisponiveis.map((album) => (
                                        <option key={album.idAlbum} value={album.idAlbum}>
                                            {album.titulo || `Álbum #${album.idAlbum}`} (
                                            {album.anoLancamento})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="genero-musica">Gênero</label>
                                <select
                                    id="genero-musica"
                                    value={idGenero}
                                    onChange={(e) => setIdGenero(e.target.value)}
                                    required
                                >
                                    <option value="">Selecione um gênero</option>
                                    {generos.map((genero) => (
                                        <option key={genero.idGenero} value={genero.idGenero}>
                                            {genero.nome}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    type="button"
                                    className="adicionar-genero-inline"
                                    onClick={() => setPopupGenero(true)}
                                >
                                    + Adicione um gênero
                                </button>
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
                                    {salvando ? "Salvando..." : "Salvar Música"}
                                </button>
                            </div>
                        </div>
                    </form>
                </section>

                <section className="secao-card">
                    <h2>Músicas Cadastradas</h2>

                    <div className="barra-chips-genero" role="group" aria-label="Filtrar por estilo musical">
                        <button
                            type="button"
                            className={`chip-genero ${filtroGenero === "" ? "selecionado" : ""}`}
                            onClick={() => setFiltroGenero("")}
                        >
                            <i className="fa-solid fa-border-all"></i> Todos
                        </button>
                        {generos.map((genero) => (
                            <button
                                key={genero.idGenero}
                                type="button"
                                className={`chip-genero ${
                                    filtroGenero === String(genero.idGenero) ? "selecionado" : ""
                                }`}
                                onClick={() => setFiltroGenero(String(genero.idGenero))}
                            >
                                {genero.nome || "Sem nome"}
                            </button>
                        ))}
                    </div>

                    <div className="filtros-barra">
                        <div className="pesquisa-tabela">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                placeholder="Buscar por título da música..."
                                value={busca}
                                onChange={(e) => {
                                    setBusca(e.target.value);
                                    setPagina(1);
                                }}
                            />
                        </div>

                        <div className="filtro-select">
                            <label htmlFor="filtro-artista-musica">Artista</label>
                            <select
                                id="filtro-artista-musica"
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

                        <div className="filtro-select">
                            <label htmlFor="filtro-genero-musica">Gênero</label>
                            <select
                                id="filtro-genero-musica"
                                value={filtroGenero}
                                onChange={(e) => setFiltroGenero(e.target.value)}
                            >
                                <option value="">Todos</option>
                                {generos.map((genero) => (
                                    <option key={genero.idGenero} value={genero.idGenero}>
                                        {genero.nome}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando músicas...</p>
                    ) : musicasFiltradas.length === 0 ? (
                        <p className="mensagem-vazia">Nenhuma música encontrada.</p>
                    ) : (
                        <>
                            <div className="tabela-padrao">
                                <table>
                                    <thead>
                                        <tr>
                                            <th></th>
                                            <th>Título</th>
                                            <th>Artista</th>
                                            <th>Álbum</th>
                                            <th>Gênero</th>
                                            <th>Duração</th>
                                            <th>Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {musicasFiltradas.map((musica) => {
                                            const estaTocando =
                                                musicaAtual?.idMusica === musica.idMusica;
                                            const nomeGenero =
                                                musica.genero?.nome ||
                                                generos.find((g) => g.idGenero === musica.idGenero)
                                                    ?.nome ||
                                                "-";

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
                                                                : "Tocar música"
                                                        }
                                                        onClick={() =>
                                                            void tocarMusica(
                                                                musica,
                                                                musicasFiltradas
                                                            )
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
                                                    <button
                                                        type="button"
                                                        className="botao-titulo-musica"
                                                        onClick={() =>
                                                            void tocarMusica(
                                                                musica,
                                                                musicasFiltradas
                                                            )
                                                        }
                                                    >
                                                        {estaTocando && tocando && (
                                                            <span
                                                                className="equalizador-animado"
                                                                aria-hidden="true"
                                                            >
                                                                <span></span>
                                                                <span></span>
                                                                <span></span>
                                                            </span>
                                                        )}
                                                        <span>{musica.titulo || "Sem título"}</span>
                                                    </button>
                                                </td>
                                                <td>
                                                    <Link to={`/artistas/${musica.idArtista}`}>
                                                        {musica.artista?.nome ||
                                                            `Artista #${musica.idArtista}`}
                                                    </Link>
                                                </td>
                                                <td>
                                                    <Link to={`/albuns/${musica.idAlbum}`}>
                                                        {musica.album?.titulo ||
                                                            `Álbum #${musica.idAlbum}`}
                                                    </Link>
                                                </td>
                                                <td>
                                                    <span className="tag-genero-badge">
                                                        {nomeGenero}
                                                    </span>
                                                </td>
                                                <td>{formatarDuracaoTimeOnly(musica.duracao)}</td>
                                                <td className="acoes">
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Editar"
                                                        onClick={() => selecionarMusica(musica)}
                                                    >
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Excluir"
                                                        onClick={() => removerMusica(musica)}
                                                    >
                                                        <i className="fa-regular fa-trash-can"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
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

                {popupGenero && (
                    <div className="fundo-popup">
                        <div className="popup-card">
                            <h2>Cadastrar Gênero</h2>
                            <form onSubmit={salvarGeneroRapido}>
                                <div className="campo-formulario">
                                    <label htmlFor="nome-genero-modal">Nome do gênero</label>
                                    <input
                                        type="text"
                                        id="nome-genero-modal"
                                        placeholder="Ex.: Rock Alternativo"
                                        value={nomeGeneroModal}
                                        onChange={(e) => setNomeGeneroModal(e.target.value)}
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="desc-genero-modal">Descrição (opcional)</label>
                                    <textarea
                                        id="desc-genero-modal"
                                        placeholder="Descreva o estilo musical"
                                        value={descricaoGeneroModal}
                                        onChange={(e) => setDescricaoGeneroModal(e.target.value)}
                                    />
                                </div>

                                <div className="botoes-popup">
                                    <button
                                        type="button"
                                        className="botao-limpar"
                                        onClick={() => {
                                            setPopupGenero(false);
                                            setNomeGeneroModal("");
                                            setDescricaoGeneroModal("");
                                        }}
                                    >
                                        Cancelar
                                    </button>
                                    <button type="submit" className="botao-salvar">
                                        Salvar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default Musicas;

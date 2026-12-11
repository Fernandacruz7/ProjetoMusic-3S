import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
    cadastrarArtista,
    editarArtista,
    excluirArtista,
    listarArtistas,
} from "../../api/artistas";
import ImagemFallback from "../../components/ImagemFallback";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { extrairMensagemErro } from "../../services/formatadores";
import { notificarErro, notificarSucesso } from "../../services/toastService";
import type { Artista } from "../../types/artista";
import { atualizarDadosArtista } from "./artistasHelpers";
import "./Artistas.css";

function Artistas() {
    const [artistas, setArtistas] = useState<Artista[]>([]);
    const [total, setTotal] = useState(0);
    const [pagina, setPagina] = useState(1);
    const tamanhoPagina = 12;

    const [busca, setBusca] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [erroLista, setErroLista] = useState("");
    const [salvando, setSalvando] = useState(false);

    // Formulário
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [nome, setNome] = useState("");
    const [modoImagem, setModoImagem] = useState<"arquivo" | "url">("url");
    const [imagemURL, setImagemURL] = useState("");
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);

    const previewArquivo = useMemo(
        () => (arquivoImagem ? URL.createObjectURL(arquivoImagem) : null),
        [arquivoImagem]
    );

    const carregarArtistas = useCallback(async () => {
        setCarregando(true);
        setErroLista("");
        try {
            const resposta = await listarArtistas(pagina, tamanhoPagina, busca);
            setArtistas(resposta.items);
            setTotal(resposta.total);
        } catch (erro) {
            const msg = extrairMensagemErro(erro, "Não foi possível carregar os artistas.");
            setErroLista(msg);
            notificarErro(msg);
        } finally {
            setCarregando(false);
        }
    }, [pagina, busca]);

    useEffect(() => {
        async function iniciar() {
            await carregarArtistas();
        }
        void iniciar();
    }, [carregarArtistas]);

    useEffect(() => {
        return () => {
            if (previewArquivo) URL.revokeObjectURL(previewArquivo);
        };
    }, [previewArquivo]);

    function limparFormulario() {
        setIdEdicao(null);
        setNome("");
        setModoImagem("url");
        setImagemURL("");
        setArquivoImagem(null);

        const inputArquivo = document.getElementById("arquivo-artista") as HTMLInputElement | null;
        if (inputArquivo) inputArquivo.value = "";
    }

    function selecionarArtista(artista: Artista) {
        setIdEdicao(artista.idArtista);
        setNome(artista.nome);
        setArquivoImagem(null);
        setModoImagem("url");
        setImagemURL(artista.imagemURL || "");

        const inputArquivo = document.getElementById("arquivo-artista") as HTMLInputElement | null;
        if (inputArquivo) inputArquivo.value = "";

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarArtista(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;

        const dados = atualizarDadosArtista({
            nome,
            modoImagem,
            arquivoImagem,
            imagemURL,
        });

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarArtista(dados);
                notificarSucesso("Artista cadastrado com sucesso!");
            } else {
                await editarArtista(idEdicao, dados);
                notificarSucesso("Artista atualizado com sucesso!");
            }

            limparFormulario();
            await carregarArtistas();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível salvar o artista."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerArtista(artista: Artista) {
        const confirmar = window.confirm(
            `Deseja realmente excluir o artista "${artista.nome}"?`
        );
        if (!confirmar) return;

        try {
            await excluirArtista(artista.idArtista);
            if (idEdicao === artista.idArtista) {
                limparFormulario();
            }
            notificarSucesso("Artista excluído com sucesso!");
            await carregarArtistas();
        } catch (erro) {
            notificarErro(
                extrairMensagemErro(
                    erro,
                    "Não foi possível excluir o artista. Verifique se há músicas vinculadas."
                )
            );
        }
    }

    const previewAtual =
        modoImagem === "arquivo" ? previewArquivo : imagemURL.trim() || null;

    const totalPaginas = Math.max(1, Math.ceil(total / tamanhoPagina));

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal pagina-artistas">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Artistas</h1>
                        <p>Visualize em cards, explore discografias e cadastre novos artistas.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="secao-card">
                    <h2>Artistas Cadastrados</h2>

                    <div className="filtros-barra">
                        <div className="pesquisa-tabela">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                placeholder="Buscar artista por nome..."
                                value={busca}
                                onChange={(e) => {
                                    setBusca(e.target.value);
                                    setPagina(1);
                                }}
                            />
                        </div>
                    </div>

                    {erroLista && (
                        <div className="aviso-api-erro">
                            <i className="fa-solid fa-triangle-exclamation"></i>
                            <span>{erroLista}</span>
                        </div>
                    )}

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando artistas...</p>
                    ) : artistas.length === 0 ? (
                        <p className="mensagem-vazia">Nenhum artista encontrado.</p>
                    ) : (
                        <>
                            <div className="grid-artistas">
                                {artistas.map((artista) => (
                                    <article className="artista-card-lista" key={artista.idArtista}>
                                        <Link
                                            to={`/artistas/${artista.idArtista}`}
                                            className="artista-card-topo"
                                        >
                                            <div className="artista-card-foto-circular">
                                                <ImagemFallback
                                                    src={artista.imagemURL}
                                                    alt={artista.nome}
                                                    icone="fa-solid fa-microphone-lines"
                                                    textoFallback="Sem foto"
                                                />
                                            </div>
                                        </Link>

                                        <div className="artista-card-info">
                                            <Link to={`/artistas/${artista.idArtista}`}>
                                                <h3>{artista.nome}</h3>
                                            </Link>
                                            <span className="artista-card-sub">Artista</span>

                                            <div className="artista-card-acoes">
                                                <Link
                                                    to={`/artistas/${artista.idArtista}`}
                                                    className="botao-acao"
                                                    title="Ver detalhes"
                                                >
                                                    <i className="fa-regular fa-eye"></i>
                                                </Link>
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Editar"
                                                    onClick={() => selecionarArtista(artista)}
                                                >
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Excluir"
                                                    onClick={() => removerArtista(artista)}
                                                >
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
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
                    <h2>{idEdicao === null ? "Cadastrar Artista" : "Editar Artista"}</h2>

                    <form className="formulario-grid" onSubmit={salvarArtista}>
                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="nome-artista">Nome do Artista</label>
                                <input
                                    type="text"
                                    id="nome-artista"
                                    placeholder="Ex.: Titãs"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="campo-formulario">
                                <label>Origem da Imagem</label>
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
                                    <label htmlFor="arquivo-artista">Foto do Artista</label>
                                    <label htmlFor="arquivo-artista" className="campo-arquivo">
                                        <i className="fa-solid fa-download"></i>
                                        <span>
                                            {arquivoImagem
                                                ? arquivoImagem.name
                                                : "Selecione uma imagem (opcional)"}
                                        </span>
                                    </label>
                                    <input
                                        type="file"
                                        id="arquivo-artista"
                                        accept="image/*"
                                        hidden
                                        onChange={(e) =>
                                            setArquivoImagem(e.target.files?.[0] || null)
                                        }
                                    />
                                </div>
                            ) : (
                                <div className="campo-formulario">
                                    <label htmlFor="url-artista">URL da Imagem (ImagemURL)</label>
                                    <input
                                        type="url"
                                        id="url-artista"
                                        placeholder="https://exemplo.com/foto.jpg"
                                        value={imagemURL}
                                        onChange={(e) => setImagemURL(e.target.value)}
                                        maxLength={255}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="coluna-formulario coluna-preview-artista">
                            <div className="campo-formulario">
                                <label>Pré-visualização do Card</label>
                                <div className="preview-artista-card">
                                    <div className="preview-artista-foto">
                                        <ImagemFallback
                                            key={previewAtual || "sem-preview"}
                                            src={previewAtual}
                                            alt={nome || "Prévia do artista"}
                                            icone="fa-solid fa-microphone-lines"
                                            textoFallback="Prévia da foto"
                                        />
                                    </div>
                                    <strong>{nome.trim() || "Nome do Artista"}</strong>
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
                                    {salvando ? "Salvando..." : "Salvar Artista"}
                                </button>
                            </div>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default Artistas;

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    cadastrarLetra,
    editarLetra,
    excluirLetra,
    listarLetras,
} from "../api/eventsApi";
import { listarTodasMusicas } from "../api/musicApi";
import MenuLateral from "../components/MenuLateral";
import MenuUsuario from "../components/MenuUsuario";
import { extrairMensagemErro } from "../services/formatadores";
import { obterUsuarioLogado } from "../services/sessaoService";
import type { LetraMusica } from "../types/events";
import type { MusicaMusic } from "../types/music";

function GerenciarLetrasPage() {
    const [searchParams] = useSearchParams();
    const idMusicaParam = searchParams.get("idMusica") ?? "";

    const usuario = obterUsuarioLogado();

    const [letras, setLetras] = useState<LetraMusica[]>([]);
    const [musicas, setMusicas] = useState<MusicaMusic[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(
        null
    );

    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [idMusica, setIdMusica] = useState(idMusicaParam);
    const [idioma, setIdioma] = useState("Português");
    const [compositores, setCompositores] = useState("");
    const [conteudo, setConteudo] = useState("");
    const [letraVisualizacao, setLetraVisualizacao] = useState<LetraMusica | null>(null);

    const carregarDados = useCallback(async () => {
        setCarregando(true);

        const [resLetras, resMusicas] = await Promise.allSettled([
            listarLetras(),
            listarTodasMusicas(),
        ]);

        if (resLetras.status === "fulfilled") {
            setLetras(resLetras.value);
        } else {
            console.warn("Não foi possível carregar as letras cadastradas:", resLetras.reason);
        }

        if (resMusicas.status === "fulfilled") {
            setMusicas(resMusicas.value);
        } else {
            console.warn("Não foi possível carregar as músicas do catálogo:", resMusicas.reason);
        }

        setCarregando(false);
    }, []);

    useEffect(() => {
        void carregarDados();
    }, [carregarDados]);

    useEffect(() => {
        if (!idMusicaParam) return;
        setIdMusica(idMusicaParam);
        const existente = letras.find((l) => String(l.idMusica) === idMusicaParam);
        if (existente) {
            setIdEdicao(existente.idLetra);
            setCompositores(existente.compositores ?? "");
            setConteudo(existente.conteudo);
        }
    }, [idMusicaParam, letras]);

    const mapaMusicas = useMemo(() => {
        const mapa = new Map<number, MusicaMusic>();
        for (const m of musicas) {
            mapa.set(m.idMusica, m);
        }
        return mapa;
    }, [musicas]);

    function limparFormulario() {
        setIdEdicao(null);
        setIdMusica("");
        setIdioma("Português");
        setCompositores("");
        setConteudo("");
    }

    function iniciarEdicao(letra: LetraMusica) {
        setIdEdicao(letra.idLetra);
        setIdMusica(String(letra.idMusica));
        setCompositores(letra.compositores ?? "");
        setConteudo(letra.conteudo);
        setMensagem(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const idMusicaNum = Number(idMusica);
        if (!Number.isInteger(idMusicaNum) || idMusicaNum <= 0 || !conteudo.trim()) {
            setMensagem({
                tipo: "erro",
                texto: "Informe uma música válida e o texto completo da letra.",
            });
            return;
        }

        setSalvando(true);
        setMensagem(null);

        const payload = {
            idMusica: idMusicaNum,
            idUsuario: usuario?.idUsuario,
            compositores: compositores.trim() || null,
            conteudo: conteudo.trim(),
        };

        try {
            if (idEdicao === null) {
                await cadastrarLetra(payload);
                setMensagem({ tipo: "ok", texto: "Letra cadastrada com sucesso!" });
            } else {
                await editarLetra(idEdicao, payload);
                setMensagem({ tipo: "ok", texto: "Letra atualizada com sucesso!" });
            }
            limparFormulario();
            await carregarDados();
        } catch (err) {
            setMensagem({
                tipo: "erro",
                texto: extrairMensagemErro(err, "Erro ao salvar a letra."),
            });
        } finally {
            setSalvando(false);
        }
    }

    async function remover(letra: LetraMusica) {
        const musica = mapaMusicas.get(letra.idMusica);
        const titulo = musica?.titulo || `Música #${letra.idMusica}`;
        if (!window.confirm(`Deseja excluir a letra de "${titulo}"?`)) return;

        try {
            await excluirLetra(letra.idLetra);
            if (idEdicao === letra.idLetra) limparFormulario();
            if (letraVisualizacao?.idLetra === letra.idLetra) setLetraVisualizacao(null);
            setMensagem({ tipo: "ok", texto: "Letra excluída com sucesso!" });
            await carregarDados();
        } catch (err) {
            setMensagem({
                tipo: "erro",
                texto: extrairMensagemErro(err, "Não foi possível excluir a letra."),
            });
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Gerenciar Letras</h1>
                        <p>
                            Cadastre, edite e visualize as letras completas das músicas do Vybe Music.
                        </p>
                    </div>

                    <MenuUsuario />
                </header>

                {mensagem && (
                    <div
                        className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
                            mensagem.tipo === "ok"
                                ? "border-[#10B981]/50 bg-[#10B981]/10 text-[#6EE7B7]"
                                : "border-rose-500/50 bg-rose-500/10 text-rose-200"
                        }`}
                    >
                        {mensagem.texto}
                    </div>
                )}

                <section className="secao-card">
                    <h2>{idEdicao === null ? "Cadastrar Letra" : "Editar Letra"}</h2>

                    <form onSubmit={(e) => void salvar(e)}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="campo-formulario md:col-span-1">
                                <label htmlFor="select-musica-letra">
                                    Música (Catálogo Vybe Music)
                                </label>
                                {musicas.length > 0 ? (
                                    <select
                                        id="select-musica-letra"
                                        required
                                        value={idMusica}
                                        onChange={(e) => setIdMusica(e.target.value)}
                                    >
                                        <option value="">Selecione uma música</option>
                                        {musicas.map((musica) => (
                                            <option key={musica.idMusica} value={musica.idMusica}>
                                                {musica.titulo || `Música #${musica.idMusica}`} —{" "}
                                                {musica.artista?.nome || `Artista #${musica.idArtista}`}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        id="select-musica-letra"
                                        type="number"
                                        min="1"
                                        required
                                        placeholder="ID da Música (ex: 1)"
                                        value={idMusica}
                                        onChange={(e) => setIdMusica(e.target.value)}
                                    />
                                )}
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="idioma-letra">Idioma (opcional)</label>
                                <select
                                    id="idioma-letra"
                                    value={idioma}
                                    onChange={(e) => setIdioma(e.target.value)}
                                >
                                    <option value="Português">Português</option>
                                    <option value="Inglês">Inglês</option>
                                    <option value="Espanhol">Espanhol</option>
                                    <option value="Outro">Outro</option>
                                </select>
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="compositores-letra">
                                    Compositores (opcional)
                                </label>
                                <input
                                    id="compositores-letra"
                                    type="text"
                                    maxLength={200}
                                    placeholder="Ex.: Ana Castela, Rodolfo Alessi"
                                    value={compositores}
                                    onChange={(e) => setCompositores(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="conteudo-letra">Texto da Letra</label>
                            <textarea
                                id="conteudo-letra"
                                rows={10}
                                required
                                placeholder="Cole ou digite a letra completa da música preservando as quebras de linha..."
                                value={conteudo}
                                onChange={(e) => setConteudo(e.target.value)}
                                className="min-h-[220px] whitespace-pre-wrap leading-relaxed"
                            />
                        </div>

                        <div className="botoes-formulario">
                            <button
                                type="button"
                                className="botao-limpar"
                                onClick={limparFormulario}
                            >
                                {idEdicao === null ? "Limpar" : "Cancelar Edição"}
                            </button>

                            <button
                                type="submit"
                                className="botao-salvar"
                                disabled={salvando}
                            >
                                <i className="fa-solid fa-floppy-disk"></i>
                                <span>
                                    {salvando
                                        ? "Salvando..."
                                        : idEdicao === null
                                          ? "Salvar Letra"
                                          : "Salvar Alterações"}
                                </span>
                            </button>
                        </div>
                    </form>
                </section>

                <section className="secao-card">
                    <h2>Letras Cadastradas ({letras.length})</h2>

                    {carregando ? (
                        <p className="text-sm text-[#9CA3C7]">Carregando letras...</p>
                    ) : letras.length === 0 ? (
                        <p className="text-sm text-[#9CA3C7]">
                            Nenhuma letra cadastrada ainda.
                        </p>
                    ) : (
                        <div className="tabela-padrao">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Música</th>
                                        <th>Artista</th>
                                        <th>Compositores</th>
                                        <th>Cadastrada por</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {letras.map((letra) => {
                                        const musica = mapaMusicas.get(letra.idMusica);
                                        return (
                                            <tr key={letra.idLetra}>
                                                <td>
                                                    <button
                                                        type="button"
                                                        onClick={() => setLetraVisualizacao(letra)}
                                                        className="cursor-pointer bg-transparent text-left font-semibold text-white transition hover:text-[#10B981]"
                                                        title="Clique para ler a letra completa"
                                                    >
                                                        {musica?.titulo || `Música #${letra.idMusica}`}
                                                    </button>
                                                </td>
                                                <td className="text-[#CBD5E1]">
                                                    {musica?.artista?.nome || "-"}
                                                </td>
                                                <td className="text-[#9CA3C7]">
                                                    {letra.compositores || "-"}
                                                </td>
                                                <td className="text-[#9CA3C7]">
                                                    {letra.usuario?.nome || `Usuário #${letra.idUsuario}`}
                                                </td>
                                                <td className="acoes">
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Ler letra"
                                                        onClick={() => setLetraVisualizacao(letra)}
                                                    >
                                                        <i className="fa-regular fa-eye"></i>
                                                    </button>
                                                    <Link
                                                        to={`/letra/${letra.idMusica}`}
                                                        className="botao-acao"
                                                        title="Abrir tela imersiva"
                                                    >
                                                        <i className="fa-solid fa-up-right-from-square"></i>
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Editar letra"
                                                        onClick={() => iniciarEdicao(letra)}
                                                    >
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Excluir letra"
                                                        onClick={() => void remover(letra)}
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
                    )}
                </section>
            </main>

            {letraVisualizacao && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                    onClick={() => setLetraVisualizacao(null)}
                >
                    <div
                        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#262A4D] bg-[#0F1123] p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#262A4D] pb-3">
                            <div>
                                <h3 className="text-xl font-bold text-white">
                                    {mapaMusicas.get(letraVisualizacao.idMusica)?.titulo ||
                                        `Música #${letraVisualizacao.idMusica}`}
                                </h3>
                                {letraVisualizacao.compositores && (
                                    <p className="mt-1 text-xs text-[#9CA3C7]">
                                        Composição: {letraVisualizacao.compositores}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => setLetraVisualizacao(null)}
                                className="botao-acao"
                                title="Fechar"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        <article className="whitespace-pre-line text-base leading-relaxed text-[#F8FAFC]">
                            {letraVisualizacao.conteudo}
                        </article>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GerenciarLetrasPage;

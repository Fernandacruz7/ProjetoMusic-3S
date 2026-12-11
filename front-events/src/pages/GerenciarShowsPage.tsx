import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
    cadastrarShow,
    editarShow,
    excluirShow,
    listarShows,
} from "../api/eventsApi";
import { listarTodosArtistas } from "../api/musicApi";
import MenuLateral from "../components/MenuLateral";
import MenuUsuario from "../components/MenuUsuario";
import {
    extrairMensagemErro,
    formatarHorario,
    formatarMoeda,
    paraInputDateTimeLocal,
} from "../services/formatadores";
import { obterUsuarioLogado } from "../services/sessaoService";
import type { ShowEvento } from "../types/events";
import type { ArtistaMusic } from "../types/music";

function GerenciarShowsPage() {
    const usuario = obterUsuarioLogado();

    const [shows, setShows] = useState<ShowEvento[]>([]);
    const [artistas, setArtistas] = useState<ArtistaMusic[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(
        null
    );

    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [idArtista, setIdArtista] = useState("");
    const [tituloTurne, setTituloTurne] = useState("");
    const [dataHora, setDataHora] = useState("");
    const [cidade, setCidade] = useState("");
    const [localEvento, setLocalEvento] = useState("");
    const [precoIngresso, setPrecoIngresso] = useState("");
    const [status, setStatus] = useState("Ingressos Disponíveis");

    const carregarDados = useCallback(async () => {
        setCarregando(true);

        const [resShows, resArtistas] = await Promise.allSettled([
            listarShows(),
            listarTodosArtistas(),
        ]);

        if (resShows.status === "fulfilled") {
            setShows(resShows.value);
        } else {
            console.warn("Não foi possível carregar os shows:", resShows.reason);
        }

        if (resArtistas.status === "fulfilled") {
            setArtistas(resArtistas.value);
        } else {
            console.warn("Não foi possível carregar a lista de artistas:", resArtistas.reason);
        }

        setCarregando(false);
    }, []);

    useEffect(() => {
        void carregarDados();
    }, [carregarDados]);

    const mapaArtistas = useMemo(() => {
        const mapa = new Map<number, ArtistaMusic>();
        for (const a of artistas) {
            mapa.set(a.idArtista, a);
        }
        return mapa;
    }, [artistas]);

    function limparFormulario() {
        setIdEdicao(null);
        setIdArtista("");
        setTituloTurne("");
        setDataHora("");
        setCidade("");
        setLocalEvento("");
        setPrecoIngresso("");
        setStatus("Ingressos Disponíveis");
    }

    function iniciarEdicao(show: ShowEvento) {
        setIdEdicao(show.idShow);
        setIdArtista(String(show.idArtista));
        setTituloTurne(show.tituloTurne);
        setDataHora(paraInputDateTimeLocal(show.dataHora));
        setCidade(show.cidade);
        setLocalEvento(show.localEvento);
        setPrecoIngresso(
            show.precoIngresso !== null && show.precoIngresso !== undefined
                ? String(show.precoIngresso)
                : ""
        );
        setStatus(show.status || "Ingressos Disponíveis");
        setMensagem(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const idArtistaNum = Number(idArtista);
        if (
            !Number.isInteger(idArtistaNum) ||
            idArtistaNum <= 0 ||
            !tituloTurne.trim() ||
            !dataHora ||
            !cidade.trim() ||
            !localEvento.trim()
        ) {
            setMensagem({
                tipo: "erro",
                texto: "Preencha todos os campos obrigatórios com valores válidos.",
            });
            return;
        }

        setSalvando(true);
        setMensagem(null);

        const precoNumero = precoIngresso.trim()
            ? Number(precoIngresso.replace(",", "."))
            : null;

        const payload = {
            idArtista: idArtistaNum,
            idUsuario: usuario?.idUsuario,
            tituloTurne: tituloTurne.trim(),
            dataHora: dataHora.length === 16 ? `${dataHora}:00` : dataHora,
            cidade: cidade.trim(),
            localEvento: localEvento.trim(),
            precoIngresso:
                precoNumero !== null && !Number.isNaN(precoNumero) ? precoNumero : null,
            status,
        };

        try {
            if (idEdicao === null) {
                await cadastrarShow(payload);
                setMensagem({ tipo: "ok", texto: "Show cadastrado com sucesso!" });
            } else {
                await editarShow(idEdicao, payload);
                setMensagem({ tipo: "ok", texto: "Show atualizado com sucesso!" });
            }
            limparFormulario();
            await carregarDados();
        } catch (err) {
            setMensagem({
                tipo: "erro",
                texto: extrairMensagemErro(err, "Erro ao salvar o show."),
            });
        } finally {
            setSalvando(false);
        }
    }

    async function remover(show: ShowEvento) {
        if (!window.confirm(`Deseja excluir o show "${show.tituloTurne}"?`)) return;

        try {
            await excluirShow(show.idShow);
            if (idEdicao === show.idShow) limparFormulario();
            setMensagem({ tipo: "ok", texto: "Show excluído com sucesso!" });
            await carregarDados();
        } catch (err) {
            setMensagem({
                tipo: "erro",
                texto: extrairMensagemErro(err, "Não foi possível excluir o show."),
            });
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Gerenciar Shows</h1>
                        <p>
                            Cadastre, edite e gerencie turnês vinculadas aos artistas do Vybe Music.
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
                    <h2>{idEdicao === null ? "Cadastrar Show" : "Editar Show"}</h2>

                    <form onSubmit={(e) => void salvar(e)}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <div className="campo-formulario">
                                <label htmlFor="select-artista-show">
                                    Artista (Catálogo Vybe Music)
                                </label>
                                {artistas.length > 0 ? (
                                    <select
                                        id="select-artista-show"
                                        required
                                        value={idArtista}
                                        onChange={(e) => setIdArtista(e.target.value)}
                                    >
                                        <option value="">Selecione um artista</option>
                                        {artistas.map((artista) => (
                                            <option key={artista.idArtista} value={artista.idArtista}>
                                                {artista.nome}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        id="select-artista-show"
                                        type="number"
                                        min="1"
                                        required
                                        placeholder="ID do Artista (ex: 1)"
                                        value={idArtista}
                                        onChange={(e) => setIdArtista(e.target.value)}
                                    />
                                )}
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="titulo-turne">Título da Turnê / Evento</label>
                                <input
                                    id="titulo-turne"
                                    type="text"
                                    required
                                    maxLength={150}
                                    placeholder="Ex.: Boiadeira Internacional Tour"
                                    value={tituloTurne}
                                    onChange={(e) => setTituloTurne(e.target.value)}
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="data-hora-show">Data e Hora</label>
                                <input
                                    id="data-hora-show"
                                    type="datetime-local"
                                    required
                                    value={dataHora}
                                    onChange={(e) => setDataHora(e.target.value)}
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="cidade-show">Cidade</label>
                                <input
                                    id="cidade-show"
                                    type="text"
                                    required
                                    maxLength={100}
                                    placeholder="Ex.: São Paulo – SP"
                                    value={cidade}
                                    onChange={(e) => setCidade(e.target.value)}
                                />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="local-show">Local do Evento</label>
                                <input
                                    id="local-show"
                                    type="text"
                                    required
                                    maxLength={150}
                                    placeholder="Ex.: Allianz Parque"
                                    value={localEvento}
                                    onChange={(e) => setLocalEvento(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="campo-formulario">
                                    <label htmlFor="preco-show">Preço (R$)</label>
                                    <input
                                        id="preco-show"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="180.00"
                                        value={precoIngresso}
                                        onChange={(e) => setPrecoIngresso(e.target.value)}
                                    />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="status-show">Status</label>
                                    <select
                                        id="status-show"
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                    >
                                        <option value="Ingressos Disponíveis">
                                            Ingressos Disponíveis
                                        </option>
                                        <option value="Esgotado">Esgotado</option>
                                    </select>
                                </div>
                            </div>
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
                                          ? "Salvar Show"
                                          : "Salvar Alterações"}
                                </span>
                            </button>
                        </div>
                    </form>
                </section>

                <section className="secao-card">
                    <h2>Shows Cadastrados ({shows.length})</h2>

                    {carregando ? (
                        <p className="text-sm text-[#9CA3C7]">Carregando shows...</p>
                    ) : shows.length === 0 ? (
                        <p className="text-sm text-[#9CA3C7]">
                            Nenhum show cadastrado até o momento.
                        </p>
                    ) : (
                        <div className="tabela-padrao">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Artista</th>
                                        <th>Turnê</th>
                                        <th>Data / Hora</th>
                                        <th>Local / Cidade</th>
                                        <th>Preço</th>
                                        <th>Status</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shows.map((show) => {
                                        const artista = mapaArtistas.get(show.idArtista);
                                        const esgotado = (show.status ?? "")
                                            .toLowerCase()
                                            .includes("esgotado");

                                        return (
                                            <tr key={show.idShow}>
                                                <td className="font-medium text-[#C4B5FD]">
                                                    {artista?.nome || `Artista #${show.idArtista}`}
                                                </td>
                                                <td className="font-semibold text-white">
                                                    {show.tituloTurne}
                                                </td>
                                                <td>
                                                    {new Date(show.dataHora).toLocaleDateString(
                                                        "pt-BR"
                                                    )}{" "}
                                                    • {formatarHorario(show.dataHora)}
                                                </td>
                                                <td className="text-[#9CA3C7]">
                                                    {show.localEvento} — {show.cidade}
                                                </td>
                                                <td className="font-semibold text-[#10B981]">
                                                    {formatarMoeda(show.precoIngresso)}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                            esgotado
                                                                ? "bg-rose-500/15 text-rose-300"
                                                                : "bg-[#10B981]/15 text-[#10B981]"
                                                        }`}
                                                    >
                                                        {show.status || "Ingressos Disponíveis"}
                                                    </span>
                                                </td>
                                                <td className="acoes">
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Editar show"
                                                        onClick={() => iniciarEdicao(show)}
                                                    >
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="botao-acao"
                                                        title="Excluir show"
                                                        onClick={() => void remover(show)}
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
        </div>
    );
}

export default GerenciarShowsPage;

import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
    FilterX,
    MapPin,
    Mic2,
    Sparkles,
    Ticket,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { listarShows } from "../api/eventsApi";
import { listarTodosArtistas } from "../api/musicApi";
import CompraIngressoModal from "../components/CompraIngressoModal";
import MenuLateral from "../components/MenuLateral";
import MenuUsuario from "../components/MenuUsuario";
import {
    chaveDataDeIso,
    chaveDataLocal,
    formatarDataCompleta,
    formatarHorario,
    formatarMoeda,
} from "../services/formatadores";
import type { ShowEvento } from "../types/events";
import type { ArtistaMusic } from "../types/music";

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MESES_PT = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
];

function obterMesInicial(shows: ShowEvento[]): Date {
    if (shows.length === 0) {
        const hoje = new Date();
        return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    }

    const agora = Date.now();
    const proximo = shows.find((s) => new Date(s.dataHora).getTime() >= agora) ?? shows[0];
    const data = new Date(proximo.dataHora);
    if (Number.isNaN(data.getTime())) {
        const hoje = new Date();
        return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    }
    return new Date(data.getFullYear(), data.getMonth(), 1);
}

function showEsgotado(show: ShowEvento): boolean {
    return (show.status ?? "").toLowerCase().includes("esgotado");
}

function ShowsPage() {
    const [shows, setShows] = useState<ShowEvento[]>([]);
    const [artistas, setArtistas] = useState<ArtistaMusic[]>([]);
    const [carregando, setCarregando] = useState(true);

    const [filtroArtista, setFiltroArtista] = useState("");
    const [filtroCidade, setFiltroCidade] = useState("");

    const [mesAtual, setMesAtual] = useState<Date>(() => {
        const hoje = new Date();
        return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    });
    const [dataSelecionada, setDataSelecionada] = useState<string>("");
    const [showParaCompra, setShowParaCompra] = useState<ShowEvento | null>(null);

    const carregarDados = useCallback(async () => {
        setCarregando(true);

        const [resShows, resArtistas] = await Promise.allSettled([
            listarShows(),
            listarTodosArtistas(),
        ]);

        if (resArtistas.status === "fulfilled") {
            setArtistas(resArtistas.value);
        } else {
            console.warn(
                "Catálogo Vybe Music indisponível no momento:",
                resArtistas.reason
            );
        }

        if (resShows.status === "fulfilled") {
            const listaShows = resShows.value;
            setShows(listaShows);

            const mesInit = obterMesInicial(listaShows);
            setMesAtual(mesInit);

            const agora = Date.now();
            const proximo =
                listaShows.find((s) => new Date(s.dataHora).getTime() >= agora) ??
                listaShows[0];
            if (proximo) {
                setDataSelecionada(chaveDataDeIso(proximo.dataHora));
            }
        } else {
            console.warn(
                "Falha ao carregar agenda na API Vybe Events:",
                resShows.reason
            );
        }

        setCarregando(false);
    }, []);

    useEffect(() => {
        void carregarDados();
    }, [carregarDados]);

    const mapaArtistas = useMemo(() => {
        const mapa = new Map<number, ArtistaMusic>();
        for (const artista of artistas) {
            mapa.set(artista.idArtista, artista);
        }
        return mapa;
    }, [artistas]);

    const cidadesDisponiveis = useMemo(() => {
        const conjunto = new Set<string>();
        for (const s of shows) {
            if (s.cidade.trim()) conjunto.add(s.cidade.trim());
        }
        return Array.from(conjunto).sort((a, b) => a.localeCompare(b, "pt-BR"));
    }, [shows]);

    const showsFiltrados = useMemo(() => {
        return shows.filter((show) => {
            const bateArtista =
                !filtroArtista || String(show.idArtista) === filtroArtista;
            const bateCidade =
                !filtroCidade ||
                show.cidade.trim().toLowerCase() === filtroCidade.toLowerCase();
            return bateArtista && bateCidade;
        });
    }, [shows, filtroArtista, filtroCidade]);

    const showsPorDia = useMemo(() => {
        const mapa = new Map<string, ShowEvento[]>();
        for (const show of showsFiltrados) {
            const chave = chaveDataDeIso(show.dataHora);
            const atuais = mapa.get(chave) ?? [];
            atuais.push(show);
            mapa.set(chave, atuais);
        }
        return mapa;
    }, [showsFiltrados]);

    useEffect(() => {
        if (showsFiltrados.length === 0) return;
        const temNoDiaAtual =
            dataSelecionada && (showsPorDia.get(dataSelecionada)?.length ?? 0) > 0;
        if (!temNoDiaAtual) {
            const primeiro = showsFiltrados[0];
            const data = new Date(primeiro.dataHora);
            if (!Number.isNaN(data.getTime())) {
                setMesAtual(new Date(data.getFullYear(), data.getMonth(), 1));
            }
            setDataSelecionada(chaveDataDeIso(primeiro.dataHora));
        }
    }, [showsFiltrados, showsPorDia, dataSelecionada]);

    const ano = mesAtual.getFullYear();
    const mes = mesAtual.getMonth();

    const celulasCalendario = useMemo(() => {
        const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
        const totalDiasMes = new Date(ano, mes + 1, 0).getDate();
        const celulas: Array<{
            chave: string;
            dia: number;
            noMesAtual: boolean;
        }> = [];

        for (let i = 0; i < primeiroDiaSemana; i++) {
            celulas.push({
                chave: `vazio-inicio-${i}`,
                dia: 0,
                noMesAtual: false,
            });
        }

        for (let dia = 1; dia <= totalDiasMes; dia++) {
            const data = new Date(ano, mes, dia);
            celulas.push({
                chave: chaveDataLocal(data),
                dia,
                noMesAtual: true,
            });
        }

        const restante = (7 - (celulas.length % 7)) % 7;
        for (let i = 0; i < restante; i++) {
            celulas.push({
                chave: `vazio-fim-${i}`,
                dia: 0,
                noMesAtual: false,
            });
        }

        return celulas;
    }, [ano, mes]);

    const showsDoDiaSelecionado = useMemo(() => {
        if (!dataSelecionada) return [];
        return showsPorDia.get(dataSelecionada) ?? [];
    }, [dataSelecionada, showsPorDia]);

    const proximosShows = useMemo(() => {
        const agora = Date.now();
        const futuros = showsFiltrados.filter(
            (s) => new Date(s.dataHora).getTime() >= agora
        );
        return (futuros.length > 0 ? futuros : showsFiltrados).slice(0, 6);
    }, [showsFiltrados]);

    function navegarMes(delta: number) {
        const novoMes = new Date(ano, mes + delta, 1);
        setMesAtual(novoMes);

        const prefixo = `${novoMes.getFullYear()}-${String(novoMes.getMonth() + 1).padStart(2, "0")}`;
        const primeiroShowMes = showsFiltrados.find((s) =>
            chaveDataDeIso(s.dataHora).startsWith(prefixo)
        );
        if (primeiroShowMes) {
            setDataSelecionada(chaveDataDeIso(primeiroShowMes.dataHora));
        }
    }

    function focarShow(show: ShowEvento) {
        const data = new Date(show.dataHora);
        if (!Number.isNaN(data.getTime())) {
            setMesAtual(new Date(data.getFullYear(), data.getMonth(), 1));
        }
        setDataSelecionada(chaveDataDeIso(show.dataHora));
    }

    function abrirCompraSeDisponivel(show: ShowEvento) {
        if (showEsgotado(show)) return;
        setShowParaCompra(show);
    }

    function limparFiltros() {
        setFiltroArtista("");
        setFiltroCidade("");
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Shows &amp; Eventos</h1>
                        <p>
                            Agenda oficial de turnês — clique nos dias em destaque e garanta seus ingressos via Pix.
                        </p>
                    </div>

                    <MenuUsuario />
                </header>

                {/* Filtros rápidos padrão Vybe Music */}
                <section className="secao-card">
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                        <div>
                            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/40 bg-[#EC4899]/10 px-3 py-1 text-xs font-semibold text-[#F472B6]">
                                <Sparkles className="h-3.5 w-3.5" />
                                Calendário Interativo de Turnês
                            </span>
                            <p className="text-sm text-[#9CA3C7]">
                                Filtre por artista ou cidade para localizar os próximos shows disponíveis.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-end gap-3">
                            <div className="min-w-[190px]">
                                <label
                                    htmlFor="filtro-artista"
                                    className="mb-1.5 block text-xs font-medium text-[#9CA3C7]"
                                >
                                    Artista
                                </label>
                                <select
                                    id="filtro-artista"
                                    value={filtroArtista}
                                    onChange={(e) => setFiltroArtista(e.target.value)}
                                    className="w-full cursor-pointer rounded-xl border border-[#262A4D] bg-[#181B34] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8B5CF6]"
                                >
                                    <option value="">Todos os artistas</option>
                                    {artistas.map((artista) => (
                                        <option key={artista.idArtista} value={artista.idArtista}>
                                            {artista.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="min-w-[190px]">
                                <label
                                    htmlFor="filtro-cidade"
                                    className="mb-1.5 block text-xs font-medium text-[#9CA3C7]"
                                >
                                    Cidade
                                </label>
                                <select
                                    id="filtro-cidade"
                                    value={filtroCidade}
                                    onChange={(e) => setFiltroCidade(e.target.value)}
                                    className="w-full cursor-pointer rounded-xl border border-[#262A4D] bg-[#181B34] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#8B5CF6]"
                                >
                                    <option value="">Todas as cidades</option>
                                    {cidadesDisponiveis.map((cidade) => (
                                        <option key={cidade} value={cidade}>
                                            {cidade}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {(filtroArtista || filtroCidade) && (
                                <button
                                    type="button"
                                    onClick={limparFiltros}
                                    className="botao-escuro text-xs"
                                >
                                    <FilterX className="h-3.5 w-3.5" />
                                    <span>Limpar</span>
                                </button>
                            )}
                        </div>
                    </div>
                </section>

                {/* Calendário + Painel Lateral */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="rounded-2xl border border-[#262A4D] bg-[#0F1123] p-5 shadow-xl lg:col-span-8">
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={() => navegarMes(-1)}
                                className="botao-escuro text-xs"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span>Mês Anterior</span>
                            </button>

                            <h2 className="text-xl font-bold text-white sm:text-2xl">
                                {MESES_PT[mes]} <span className="text-[#9CA3C7]">{ano}</span>
                            </h2>

                            <button
                                type="button"
                                onClick={() => navegarMes(1)}
                                className="botao-escuro text-xs"
                            >
                                <span>Próximo Mês</span>
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="mb-2 grid grid-cols-7 gap-2 text-center">
                            {DIAS_SEMANA.map((dia) => (
                                <div
                                    key={dia}
                                    className="py-1.5 text-xs font-semibold uppercase tracking-wider text-[#9CA3C7]"
                                >
                                    {dia}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-2">
                            {celulasCalendario.map((celula) => {
                                    if (!celula.noMesAtual) {
                                        return (
                                            <div
                                                key={celula.chave}
                                                className="min-h-[82px] rounded-xl border border-[#191C36] bg-[#070812]/60 sm:min-h-[92px]"
                                            />
                                        );
                                    }

                                    const showsDia = showsPorDia.get(celula.chave) ?? [];
                                    const possuiShow = showsDia.length > 0;
                                    const selecionado = dataSelecionada === celula.chave;
                                    const primeiroArtista = possuiShow
                                        ? mapaArtistas.get(showsDia[0].idArtista)
                                        : undefined;

                                    return (
                                        <button
                                            key={celula.chave}
                                            type="button"
                                            onClick={() => setDataSelecionada(celula.chave)}
                                            className={`group relative flex min-h-[82px] cursor-pointer flex-col justify-between rounded-xl border p-2 text-left transition sm:min-h-[92px] sm:p-2.5 ${
                                                possuiShow
                                                    ? "border-[#EC4899]/60 bg-gradient-to-br from-[#8B5CF6]/25 via-[#EC4899]/18 to-[#0F1123] shadow-md shadow-purple-500/15 hover:border-[#EC4899] hover:from-[#8B5CF6]/35 hover:via-[#EC4899]/25"
                                                    : "border-[#262A4D]/70 bg-[#181B34]/45 text-[#9CA3C7] hover:border-[#8B5CF6]/50"
                                            } ${
                                                selecionado
                                                    ? "ring-2 ring-[#10B981] ring-offset-2 ring-offset-[#0F1123]"
                                                    : ""
                                            }`}
                                        >
                                            <div className="pointer-events-none flex items-start justify-between gap-1">
                                                <span
                                                    className={`text-sm font-bold ${
                                                        possuiShow ? "text-white" : "text-[#9CA3C7]"
                                                    }`}
                                                >
                                                    {celula.dia}
                                                </span>

                                                {possuiShow && (
                                                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EC4899] px-1.5 text-[10px] font-bold text-white shadow">
                                                        {showsDia.length}
                                                    </span>
                                                )}
                                            </div>

                                            {possuiShow && (
                                                <div className="pointer-events-none mt-1 flex items-center gap-1.5">
                                                    <div className="h-7 w-7 shrink-0 overflow-hidden rounded-full border border-white/30 bg-[#181B34]">
                                                        {primeiroArtista?.imagemURL ? (
                                                            <img
                                                                src={primeiroArtista.imagemURL}
                                                                alt={primeiroArtista.nome}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-[#C4B5FD]">
                                                                <Mic2 className="h-3.5 w-3.5" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="hidden truncate text-[11px] font-medium text-[#F8FAFC] sm:block">
                                                        {primeiroArtista?.nome ||
                                                            showsDia[0].tituloTurne}
                                                    </span>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#262A4D] pt-3 text-xs text-[#9CA3C7]">
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-3 w-3 rounded border border-[#EC4899] bg-gradient-to-br from-[#8B5CF6]/50 to-[#EC4899]/50" />
                                    Dia com show agendado
                                </span>
                                <span className="inline-flex items-center gap-2">
                                    <span className="h-3 w-3 rounded ring-2 ring-[#10B981]" />
                                    Dia selecionado
                                </span>
                            </div>
                            {carregando && (
                                <span className="inline-flex items-center gap-1.5 text-[#C4B5FD]">
                                    <i className="fa-solid fa-spinner fa-spin"></i>
                                    Sincronizando agenda...
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Painel Lateral Interativo de Detalhes do Dia */}
                    <aside className="flex flex-col rounded-2xl border border-[#262A4D] bg-[#0F1123] p-5 shadow-xl lg:col-span-4">
                        <div className="mb-4 border-b border-[#262A4D] pb-3">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                                Detalhes da Data
                            </span>
                            <h3 className="mt-1 text-lg font-bold capitalize text-white">
                                {dataSelecionada
                                    ? formatarDataCompleta(`${dataSelecionada}T12:00:00`)
                                    : "Selecione um dia no calendário"}
                            </h3>
                        </div>

                        {showsDoDiaSelecionado.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                                <CalendarDays className="mb-3 h-10 w-10 text-[#262A4D]" />
                                <p className="text-sm font-medium text-[#CBD5E1]">
                                    Nenhum show nesta data
                                </p>
                                <p className="mt-1 text-xs text-[#9CA3C7]">
                                    Clique em um dia destacado em roxo/rosa para visualizar os detalhes do evento.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4 overflow-y-auto">
                                {showsDoDiaSelecionado.map((show) => {
                                    const artista = mapaArtistas.get(show.idArtista);
                                    const esgotado = showEsgotado(show);

                                    return (
                                        <article
                                            key={show.idShow}
                                            onClick={() => abrirCompraSeDisponivel(show)}
                                            className={`rounded-2xl border border-[#262A4D] bg-[#181B34]/75 p-4 transition ${
                                                esgotado
                                                    ? "opacity-90"
                                                    : "cursor-pointer hover:border-[#EC4899] hover:bg-[#1E2242]"
                                            }`}
                                        >
                                            <div className="mb-3 flex items-center gap-3">
                                                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#EC4899]/60 bg-[#070812]">
                                                    {artista?.imagemURL ? (
                                                        <img
                                                            src={artista.imagemURL}
                                                            alt={artista.nome}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-[#C4B5FD]">
                                                            <Mic2 className="h-6 w-6" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-xs font-semibold uppercase tracking-wide text-[#C4B5FD]">
                                                        {artista?.nome || `Artista #${show.idArtista}`}
                                                    </p>
                                                    <h4 className="text-base font-bold leading-snug text-white">
                                                        {show.tituloTurne}
                                                    </h4>
                                                </div>
                                            </div>

                                            <div className="space-y-2 text-xs text-[#CBD5E1]">
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
                                                    <span>
                                                        <strong className="text-white">
                                                            {show.localEvento}
                                                        </strong>{" "}
                                                        • {show.cidade}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#8B5CF6]" />
                                                    <span>
                                                        Horário:{" "}
                                                        <strong className="text-white">
                                                            {formatarHorario(show.dataHora)}
                                                        </strong>
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 pt-2">
                                                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#10B981]">
                                                        <Ticket className="h-4 w-4" />
                                                        {formatarMoeda(show.precoIngresso)}
                                                    </span>

                                                    <span
                                                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                                                            esgotado
                                                                ? "border border-rose-500/40 bg-rose-500/15 text-rose-300"
                                                                : "border border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]"
                                                        }`}
                                                    >
                                                        {show.status || "Ingressos Disponíveis"}
                                                    </span>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={esgotado}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    abrirCompraSeDisponivel(show);
                                                }}
                                                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                                                    esgotado
                                                        ? "cursor-not-allowed border border-rose-500/30 bg-rose-500/10 text-rose-300"
                                                        : "vybe-gradient-bg cursor-pointer text-white shadow-md shadow-purple-500/20 hover:opacity-95"
                                                }`}
                                            >
                                                <Ticket className="h-3.5 w-3.5" />
                                                <span>
                                                    {esgotado ? "Esgotado" : "Comprar Ingresso"}
                                                </span>
                                            </button>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </aside>
                </section>

                {/* Seção Resumida de Próximos Shows */}
                <section className="secao-card mt-6">
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <h2 className="mb-0">Próximos Shows</h2>
                        <span className="text-xs text-[#9CA3C7]">
                            {showsFiltrados.length} evento(s) encontrado(s)
                        </span>
                    </div>

                    {proximosShows.length === 0 ? (
                        <p className="text-sm text-[#9CA3C7]">
                            Nenhum show encontrado com os filtros selecionados.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {proximosShows.map((show) => {
                                const artista = mapaArtistas.get(show.idArtista);
                                const esgotado = showEsgotado(show);

                                return (
                                    <div
                                        key={show.idShow}
                                        role="button"
                                        tabIndex={0}
                                        onClick={() => {
                                            focarShow(show);
                                            abrirCompraSeDisponivel(show);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                focarShow(show);
                                                abrirCompraSeDisponivel(show);
                                            }
                                        }}
                                        className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[#262A4D] bg-[#181B34]/65 p-4 text-left transition hover:-translate-y-0.5 hover:border-[#EC4899]/70"
                                    >
                                        <div>
                                            <div className="mb-3 flex items-center gap-3">
                                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#262A4D] bg-[#070812]">
                                                    {artista?.imagemURL ? (
                                                        <img
                                                            src={artista.imagemURL}
                                                            alt={artista.nome}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center text-[#8B5CF6]">
                                                            <Mic2 className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-semibold text-[#C4B5FD]">
                                                        {artista?.nome || `Artista #${show.idArtista}`}
                                                    </p>
                                                    <h3 className="truncate text-sm font-bold text-white">
                                                        {show.tituloTurne}
                                                    </h3>
                                                </div>
                                            </div>

                                            <p className="text-xs text-[#CBD5E1]">
                                                {show.localEvento} • {show.cidade}
                                            </p>
                                            <p className="mt-1 text-xs text-[#9CA3C7]">
                                                {new Date(show.dataHora).toLocaleDateString("pt-BR")} às{" "}
                                                {formatarHorario(show.dataHora)}
                                            </p>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#262A4D] pt-3">
                                            <span className="text-xs font-bold text-[#10B981]">
                                                {formatarMoeda(show.precoIngresso)}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={esgotado}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    focarShow(show);
                                                    abrirCompraSeDisponivel(show);
                                                }}
                                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                                                    esgotado
                                                        ? "cursor-not-allowed bg-rose-500/15 text-rose-300"
                                                        : "vybe-gradient-bg cursor-pointer text-white hover:opacity-95"
                                                }`}
                                            >
                                                <Ticket className="h-3 w-3" />
                                                <span>
                                                    {esgotado ? "Esgotado" : "Comprar Ingresso"}
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>

            <CompraIngressoModal
                show={showParaCompra}
                artista={showParaCompra ? mapaArtistas.get(showParaCompra.idArtista) : undefined}
                aoFechar={() => setShowParaCompra(null)}
            />
        </div>
    );
}

export default ShowsPage;

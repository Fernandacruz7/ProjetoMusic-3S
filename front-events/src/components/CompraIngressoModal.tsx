import {
    CalendarDays,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    MapPin,
    Mic2,
    Minus,
    Plus,
    QrCode,
    Ticket,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
    formatarDataCompleta,
    formatarHorario,
    formatarMoeda,
} from "../services/formatadores";
import type { ShowEvento } from "../types/events";
import type { ArtistaMusic } from "../types/music";

const CHAVE_PIX = "390.442.788-19";
const FAVORECIDO_PIX = "Gustavo Sposito";

interface CompraIngressoModalProps {
    show: ShowEvento | null;
    artista?: ArtistaMusic;
    aoFechar: () => void;
}

type EtapaCompra = "selecao" | "pix" | "concluido";

function CompraIngressoModal({ show, artista, aoFechar }: CompraIngressoModalProps) {
    const [quantidade, setQuantidade] = useState(1);
    const [etapa, setEtapa] = useState<EtapaCompra>("selecao");
    const [chaveCopiada, setChaveCopiada] = useState(false);
    const [codigoReserva, setCodigoReserva] = useState("");

    useEffect(() => {
        if (!show) return;
        setQuantidade(1);
        setEtapa("selecao");
        setChaveCopiada(false);
        setCodigoReserva(`VYBE-${show.idShow}-${Math.floor(1000 + Math.random() * 9000)}`);
    }, [show]);

    useEffect(() => {
        if (!show) return;
        function aoPressionarEsc(e: KeyboardEvent) {
            if (e.key === "Escape") aoFechar();
        }
        window.addEventListener("keydown", aoPressionarEsc);
        return () => window.removeEventListener("keydown", aoPressionarEsc);
    }, [show, aoFechar]);

    if (!show) return null;

    const valorUnitario =
        show.precoIngresso !== null && show.precoIngresso !== undefined
            ? Number(show.precoIngresso)
            : 0;
    const valorTotal = quantidade * valorUnitario;

    async function copiarChavePix() {
        try {
            await navigator.clipboard.writeText(CHAVE_PIX);
            setChaveCopiada(true);
            window.setTimeout(() => setChaveCopiada(false), 2500);
        } catch {
            const area = document.createElement("textarea");
            area.value = CHAVE_PIX;
            document.body.appendChild(area);
            area.select();
            document.execCommand("copy");
            document.body.removeChild(area);
            setChaveCopiada(true);
            window.setTimeout(() => setChaveCopiada(false), 2500);
        }
    }

    function alterarQuantidade(delta: number) {
        setQuantidade((atual) => Math.min(10, Math.max(1, atual + delta)));
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={aoFechar}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-compra-titulo"
        >
            <div
                className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#262A4D] bg-[#13131F] p-6 text-[#F8FAFC] shadow-2xl shadow-purple-950/40"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={aoFechar}
                    className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#262A4D] bg-[#181B34] text-[#9CA3C7] transition hover:border-[#EC4899] hover:text-white"
                    aria-label="Fechar modal"
                >
                    <X className="h-4 w-4" />
                </button>

                {/* Cabeçalho do Show */}
                <div className="mb-5 flex items-center gap-4 pr-10">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#EC4899]/70 bg-[#0B0B13]">
                        {artista?.imagemURL ? (
                            <img
                                src={artista.imagemURL}
                                alt={artista.nome}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#C4B5FD]">
                                <Mic2 className="h-7 w-7" />
                            </div>
                        )}
                    </div>

                    <div className="min-w-0">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
                            {artista?.nome || `Artista #${show.idArtista}`}
                        </span>
                        <h2
                            id="modal-compra-titulo"
                            className="text-xl font-bold leading-tight text-white"
                        >
                            {show.tituloTurne}
                        </h2>
                    </div>
                </div>

                {/* Detalhes do Evento */}
                <div className="mb-5 space-y-2 rounded-2xl border border-[#262A4D] bg-[#181B34]/75 p-4 text-xs text-[#CBD5E1]">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
                        <span className="capitalize">
                            {formatarDataCompleta(show.dataHora)}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-[#EC4899]" />
                        <span>
                            Horário:{" "}
                            <strong className="text-white">
                                {formatarHorario(show.dataHora)}
                            </strong>
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-[#10B981]" />
                        <span>
                            <strong className="text-white">{show.localEvento}</strong> •{" "}
                            {show.cidade}
                        </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#262A4D] pt-2.5">
                        <span className="text-[#9CA3C7]">Valor unitário</span>
                        <strong className="text-sm text-[#10B981]">
                            {show.precoIngresso !== null && show.precoIngresso !== undefined
                                ? formatarMoeda(valorUnitario)
                                : "Gratuito / R$ 0,00"}
                        </strong>
                    </div>
                </div>

                {etapa === "selecao" && (
                    <div className="space-y-5">
                        {/* Seletor de Quantidade */}
                        <div className="flex items-center justify-between rounded-2xl border border-[#262A4D] bg-[#0B0B13]/80 p-4">
                            <div>
                                <p className="text-sm font-bold text-white">
                                    Quantidade de Ingressos
                                </p>
                                <p className="text-xs text-[#9CA3C7]">
                                    Mínimo 1 • Máximo 10 por reserva
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => alterarQuantidade(-1)}
                                    disabled={quantidade <= 1}
                                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#262A4D] bg-[#181B34] text-white transition hover:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Diminuir quantidade"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-7 text-center text-lg font-bold text-white">
                                    {quantidade}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => alterarQuantidade(1)}
                                    disabled={quantidade >= 10}
                                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[#262A4D] bg-[#181B34] text-white transition hover:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Aumentar quantidade"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Valor Total */}
                        <div className="flex items-center justify-between rounded-2xl border border-[#8B5CF6]/40 bg-gradient-to-r from-[#8B5CF6]/15 to-[#EC4899]/15 px-5 py-4">
                            <div>
                                <span className="block text-xs text-[#CBD5E1]">
                                    Valor Total ({quantidade}{" "}
                                    {quantidade === 1 ? "ingresso" : "ingressos"})
                                </span>
                                <strong className="text-2xl font-bold text-[#10B981]">
                                    {formatarMoeda(valorTotal)}
                                </strong>
                            </div>
                            <Ticket className="h-8 w-8 text-[#EC4899]" />
                        </div>

                        <button
                            type="button"
                            onClick={() => setEtapa("pix")}
                            className="vybe-gradient-bg flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95"
                        >
                            <QrCode className="h-4 w-4" />
                            <span>Pagar com Pix</span>
                        </button>
                    </div>
                )}

                {etapa === "pix" && (
                    <div className="space-y-4">
                        <div className="rounded-2xl border border-[#10B981]/50 bg-[#10B981]/10 p-4 text-center">
                            <span className="block text-xs font-medium uppercase tracking-wider text-[#6EE7B7]">
                                Valor Total a Transferir via Pix
                            </span>
                            <strong className="mt-1 block text-3xl font-extrabold text-white">
                                {formatarMoeda(valorTotal)}
                            </strong>
                            <span className="mt-1 block text-xs text-[#CBD5E1]">
                                {quantidade} {quantidade === 1 ? "ingresso" : "ingressos"} •{" "}
                                {show.tituloTurne}
                            </span>
                        </div>

                        <div className="space-y-3 rounded-2xl border border-[#262A4D] bg-[#0B0B13]/85 p-4">
                            <div className="flex items-center justify-between gap-2 text-sm">
                                <span className="text-[#9CA3C7]">Chave Pix:</span>
                                <strong className="font-mono text-base text-white">
                                    {CHAVE_PIX}
                                </strong>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-sm">
                                <span className="text-[#9CA3C7]">Favorecido / Titular:</span>
                                <strong className="text-white">{FAVORECIDO_PIX}</strong>
                            </div>

                            <button
                                type="button"
                                onClick={() => void copiarChavePix()}
                                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#262A4D] bg-[#181B34] px-4 py-2.5 text-xs font-semibold text-white transition hover:border-[#10B981] hover:text-[#10B981]"
                            >
                                {chaveCopiada ? (
                                    <>
                                        <Check className="h-4 w-4 text-[#10B981]" />
                                        <span className="text-[#10B981]">Chave Pix copiada!</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4" />
                                        <span>Copiar Chave Pix</span>
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="flex flex-col gap-2.5 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setEtapa("selecao")}
                                className="cursor-pointer rounded-xl border border-[#262A4D] bg-[#181B34] px-4 py-3 text-xs font-semibold text-[#CBD5E1] transition hover:text-white"
                            >
                                Alterar quantidade
                            </button>

                            <button
                                type="button"
                                onClick={() => setEtapa("concluido")}
                                className="vybe-gradient-bg flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/25 transition hover:opacity-95"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Confirmar Pagamento / Concluir Reserva</span>
                            </button>
                        </div>
                    </div>
                )}

                {etapa === "concluido" && (
                    <div className="space-y-4 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]">
                            <CheckCircle2 className="h-9 w-9" />
                        </div>

                        <div>
                            <h3 className="text-xl font-bold text-white">
                                Reserva Concluída com Sucesso!
                            </h3>
                            <p className="mt-1 text-xs text-[#9CA3C7]">
                                Código da reserva:{" "}
                                <strong className="text-[#C4B5FD]">{codigoReserva}</strong>
                            </p>
                        </div>

                        <div className="space-y-2 rounded-2xl border border-[#262A4D] bg-[#0B0B13]/80 p-4 text-left text-xs text-[#CBD5E1]">
                            <p>
                                <strong className="text-white">Show:</strong>{" "}
                                {artista?.nome || `Artista #${show.idArtista}`} —{" "}
                                {show.tituloTurne}
                            </p>
                            <p>
                                <strong className="text-white">Data e Hora:</strong>{" "}
                                {new Date(show.dataHora).toLocaleDateString("pt-BR")} às{" "}
                                {formatarHorario(show.dataHora)}
                            </p>
                            <p>
                                <strong className="text-white">Local:</strong> {show.localEvento} •{" "}
                                {show.cidade}
                            </p>
                            <p>
                                <strong className="text-white">Ingressos Reservados:</strong>{" "}
                                {quantidade} {quantidade === 1 ? "ingresso" : "ingressos"}
                            </p>
                            <p>
                                <strong className="text-white">Total via Pix ({FAVORECIDO_PIX}):</strong>{" "}
                                <span className="font-bold text-[#10B981]">
                                    {formatarMoeda(valorTotal)}
                                </span>
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={aoFechar}
                            className="vybe-gradient-bg w-full cursor-pointer rounded-xl px-5 py-3 text-sm font-bold text-white transition hover:opacity-95"
                        >
                            Fechar
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CompraIngressoModal;

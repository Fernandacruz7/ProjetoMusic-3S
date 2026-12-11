import { Check, Copy, Disc3, FilePlus2, Mic2, Music2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { buscarLetraPorMusica } from "../api/eventsApi";
import { buscarMusicaDetalhada } from "../api/musicApi";
import { extrairMensagemErro } from "../services/formatadores";
import type { LetraMusica } from "../types/events";
import type { MusicaMusic } from "../types/music";

function LetraImersivaPage() {
    const { idMusica } = useParams();
    const navigate = useNavigate();
    const idNumerico = Number(idMusica);
    const idValido = Number.isInteger(idNumerico) && idNumerico > 0;

    const [musica, setMusica] = useState<MusicaMusic | null>(null);
    const [letra, setLetra] = useState<LetraMusica | null>(null);
    const [carregando, setCarregando] = useState(idValido);
    const [erro, setErro] = useState(idValido ? "" : "Identificador de música inválido.");
    const [copiada, setCopiada] = useState(false);

    useEffect(() => {
        if (!idValido) return;

        let ativo = true;
        setCarregando(true);
        setErro("");

        Promise.allSettled([
            buscarMusicaDetalhada(idNumerico),
            buscarLetraPorMusica(idNumerico),
        ])
            .then(([resMusica, resLetra]) => {
                if (!ativo) return;

                if (resMusica.status === "fulfilled") {
                    setMusica(resMusica.value);
                }

                if (resLetra.status === "fulfilled") {
                    setLetra(resLetra.value);
                } else {
                    setErro(
                        extrairMensagemErro(
                            resLetra.reason,
                            "Não foi possível consultar a letra desta música.",
                            "API Vybe Events"
                        )
                    );
                }
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, [idNumerico, idValido]);

    async function copiarLetra() {
        if (!letra?.conteudo) return;
        try {
            await navigator.clipboard.writeText(letra.conteudo);
            setCopiada(true);
            window.setTimeout(() => setCopiada(false), 2200);
        } catch {
            // Fallback silencioso caso o navegador bloqueie clipboard em contexto restrito
        }
    }

    function irParaCadastroLetra() {
        navigate(`/gerenciar/letras?idMusica=${idNumerico}`);
    }

    const capaUrl = musica?.album?.imagemURL ?? null;
    const nomeArtista = musica?.artista?.nome || musica?.album?.artista?.nome || "Artista Vybe Music";
    const tituloMusica = musica?.titulo || `Música #${idNumerico}`;

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#0B0B13] text-[#F8FAFC]">
            {/* Fundo imersivo com capa desfocada */}
            {capaUrl && (
                <div
                    className="pointer-events-none fixed inset-0 scale-110 bg-cover bg-center opacity-30 blur-3xl transition-opacity duration-500"
                    style={{ backgroundImage: `url("${capaUrl}")` }}
                    aria-hidden="true"
                />
            )}
            <div
                className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0B0B13]/80 via-[#0B0B13]/85 to-[#0B0B13]"
                aria-hidden="true"
            />

            <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col px-5 py-5">
                {/* Barra superior discreta */}
                <header className="mb-5 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#13131F]/80 px-3 py-1.5 backdrop-blur-md">
                        <span className="vybe-gradient-bg flex h-5 w-5 items-center justify-center rounded-full text-white">
                            <Mic2 className="h-3 w-3" />
                        </span>
                        <span className="vybe-gradient-text text-xs font-bold tracking-wide">
                            Vybe Music • Letra
                        </span>
                    </div>

                    {window.opener && (
                        <button
                            type="button"
                            onClick={() => window.close()}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#13131F]/80 text-[#9CA3C7] backdrop-blur-md transition hover:border-[#EC4899]/60 hover:text-white"
                            title="Fechar janela"
                            aria-label="Fechar janela"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </header>

                {/* Cabeçalho da faixa */}
                <section className="mb-6 flex items-center gap-4 rounded-2xl border border-white/10 bg-[#13131F]/75 p-4 backdrop-blur-xl">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#262A4D] bg-[#181B34] shadow-lg">
                        {capaUrl ? (
                            <img
                                src={capaUrl}
                                alt={tituloMusica}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#8B5CF6]">
                                <Disc3 className="h-9 w-9" />
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <h1 className="truncate text-xl font-bold text-white sm:text-2xl">
                            {tituloMusica}
                        </h1>
                        <p className="truncate text-sm font-medium text-[#C4B5FD]">
                            {nomeArtista}
                        </p>
                        {musica?.album?.titulo && (
                            <p className="mt-0.5 truncate text-xs text-[#9CA3C7]">
                                Álbum: {musica.album.titulo}
                            </p>
                        )}
                        {letra?.compositores && (
                            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#262A4D] bg-[#181B34]/90 px-2.5 py-0.5 text-[11px] text-[#CBD5E1]">
                                Composição: {letra.compositores}
                            </p>
                        )}
                    </div>
                </section>

                {/* Corpo da letra */}
                <main className="flex flex-1 flex-col rounded-2xl border border-white/10 bg-[#13131F]/70 p-6 backdrop-blur-xl">
                    {carregando ? (
                        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center text-[#9CA3C7]">
                            <Music2 className="mb-3 h-8 w-8 animate-pulse text-[#8B5CF6]" />
                            <p className="text-sm">Carregando letra da música...</p>
                        </div>
                    ) : erro ? (
                        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                            <p className="mb-2 text-base font-semibold text-rose-300">
                                Não foi possível carregar a letra
                            </p>
                            <p className="text-sm text-[#9CA3C7]">{erro}</p>
                        </div>
                    ) : letra ? (
                        <>
                            <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                                <span className="text-xs font-medium uppercase tracking-wider text-[#9CA3C7]">
                                    Letra completa
                                </span>

                                <button
                                    type="button"
                                    onClick={() => void copiarLetra()}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#262A4D] bg-[#181B34] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#10B981] hover:text-[#10B981]"
                                >
                                    {copiada ? (
                                        <>
                                            <Check className="h-3.5 w-3.5 text-[#10B981]" />
                                            <span>Letra copiada!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="h-3.5 w-3.5" />
                                            <span>Copiar Letra</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            <article className="flex-1 overflow-y-auto pr-1 text-lg leading-relaxed whitespace-pre-line text-[#F8FAFC] sm:text-[1.2rem] sm:leading-8">
                                {letra.conteudo}
                            </article>

                            {letra.usuario?.nome && (
                                <footer className="mt-6 border-t border-white/10 pt-3 text-right text-xs text-[#9CA3C7]">
                                    Cadastrada por <strong className="text-[#CBD5E1]">{letra.usuario.nome}</strong>
                                </footer>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EC4899]/40 bg-gradient-to-br from-[#8B5CF6]/20 to-[#EC4899]/20 text-[#EC4899]">
                                <Mic2 className="h-8 w-8" />
                            </div>
                            <h2 className="mb-2 text-lg font-bold text-white">
                                Letra ainda não cadastrada
                            </h2>
                            <p className="mb-6 max-w-sm text-sm leading-relaxed text-[#9CA3C7]">
                                Esta música ainda não possui letra registrada no Vybe Events.
                                Colabore enviando a letra oficial agora mesmo.
                            </p>
                            <button
                                type="button"
                                onClick={irParaCadastroLetra}
                                className="vybe-gradient-bg inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95"
                            >
                                <FilePlus2 className="h-4 w-4" />
                                <span>Cadastrar letra desta música</span>
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default LetraImersivaPage;

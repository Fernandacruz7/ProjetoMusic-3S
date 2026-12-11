import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { listarMusicasPorAlbum } from "../api/musicas";
import {
    resolverAudioLocal,
    timeOnlyParaSegundos,
} from "../services/audioResolver";
import { extrairMensagemErro } from "../services/formatadores";
import { notificarErro, notificarInfo } from "../services/toastService";
import type { Album } from "../types/album";
import type { Musica } from "../types/musica";

interface PlayerContextValue {
    fila: Musica[];
    indiceAtual: number;
    musicaAtual: Musica | null;
    tocando: boolean;
    carregandoAudio: boolean;
    modoSilencioso: boolean;
    tempoAtual: number;
    duracaoAudio: number;
    volume: number;
    mudo: boolean;
    tocarMusica: (musica: Musica, novaFila?: Musica[]) => Promise<void>;
    tocarLista: (musicas: Musica[], indiceInicial?: number) => Promise<void>;
    tocarAlbum: (album: Album) => Promise<void>;
    alternarPlayPause: () => Promise<void>;
    proximaFaixa: () => Promise<void>;
    faixaAnterior: () => Promise<void>;
    buscarTempo: (segundos: number) => void;
    alterarVolume: (valor: number) => void;
    alternarMudo: () => void;
    pararPlayer: () => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const tempoSimuladoRef = useRef(0);
    const requisicaoIdRef = useRef(0);

    const [fila, setFila] = useState<Musica[]>([]);
    const [indiceAtual, setIndiceAtual] = useState<number>(-1);
    const [tocando, setTocando] = useState(false);
    const [carregandoAudio, setCarregandoAudio] = useState(false);
    const [modoSilencioso, setModoSilencioso] = useState(false);
    const [tempoAtual, setTempoAtual] = useState(0);
    const [duracaoAudio, setDuracaoAudio] = useState(0);
    const [volume, setVolume] = useState(0.8);
    const [mudo, setMudo] = useState(false);

    const musicaAtual = indiceAtual >= 0 && indiceAtual < fila.length ? fila[indiceAtual] : null;

    const limparElementoAudio = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
    }, []);

    const ativarModoSilencioso = useCallback(
        (musica: Musica) => {
            limparElementoAudio();
            const duracaoApi = timeOnlyParaSegundos(musica.duracao);
            tempoSimuladoRef.current = 0;
            setModoSilencioso(true);
            setTempoAtual(0);
            setDuracaoAudio(duracaoApi > 0 ? duracaoApi : 180);
            setTocando(true);
            setCarregandoAudio(false);
        },
        [limparElementoAudio]
    );

    const carregarEReproduzir = useCallback(
        async (musica: Musica) => {
            const audio = audioRef.current;
            if (!audio) return;

            const reqAtual = ++requisicaoIdRef.current;
            setCarregandoAudio(true);
            setTempoAtual(0);
            setDuracaoAudio(0);
            tempoSimuladoRef.current = 0;

            const caminhoLocal = await resolverAudioLocal(musica);
            if (reqAtual !== requisicaoIdRef.current) return;

            if (!caminhoLocal) {
                ativarModoSilencioso(musica);
                return;
            }

            setModoSilencioso(false);
            audio.src = caminhoLocal;
            audio.load();

            try {
                await audio.play();
                if (reqAtual === requisicaoIdRef.current) {
                    setTocando(true);
                }
            } catch {
                if (reqAtual === requisicaoIdRef.current) {
                    setTocando(false);
                }
            } finally {
                if (reqAtual === requisicaoIdRef.current) {
                    setCarregandoAudio(false);
                }
            }
        },
        [ativarModoSilencioso]
    );

    const tocarLista = useCallback(
        async (musicas: Musica[], indiceInicial: number = 0) => {
            if (musicas.length === 0) {
                notificarInfo("Nenhuma música disponível para reprodução.");
                return;
            }
            const indiceSeguro = Math.max(0, Math.min(indiceInicial, musicas.length - 1));
            setFila(musicas);
            setIndiceAtual(indiceSeguro);
            await carregarEReproduzir(musicas[indiceSeguro]);
        },
        [carregarEReproduzir]
    );

    const alternarPlayPause = useCallback(async () => {
        if (!musicaAtual) return;

        if (modoSilencioso) {
            setTocando((atual) => !atual);
            return;
        }

        const audio = audioRef.current;
        if (!audio) return;

        if (tocando) {
            audio.pause();
            setTocando(false);
        } else {
            try {
                await audio.play();
                setTocando(true);
            } catch {
                await carregarEReproduzir(musicaAtual);
            }
        }
    }, [musicaAtual, modoSilencioso, tocando, carregarEReproduzir]);

    const tocarMusica = useCallback(
        async (musica: Musica, novaFila?: Musica[]) => {
            if (musicaAtual?.idMusica === musica.idMusica) {
                await alternarPlayPause();
                return;
            }

            const filaFinal = novaFila && novaFila.length > 0 ? novaFila : [musica];
            const indiceEncontrado = filaFinal.findIndex(
                (item) => item.idMusica === musica.idMusica
            );
            const indice = indiceEncontrado >= 0 ? indiceEncontrado : 0;

            setFila(filaFinal);
            setIndiceAtual(indice);
            await carregarEReproduzir(filaFinal[indice]);
        },
        [musicaAtual, alternarPlayPause, carregarEReproduzir]
    );

    const tocarAlbum = useCallback(
        async (album: Album) => {
            try {
                const faixas = await listarMusicasPorAlbum(album.idAlbum);
                if (faixas.length === 0) {
                    notificarInfo(
                        `O álbum "${album.titulo || "selecionado"}" ainda não possui faixas cadastradas.`
                    );
                    return;
                }

                const faixasOrdenadas = [...faixas]
                    .sort((a, b) => a.idMusica - b.idMusica)
                    .map((faixa) => ({
                        ...faixa,
                        album: faixa.album ?? album,
                        artista: faixa.artista ?? album.artista ?? null,
                    }));

                await tocarLista(faixasOrdenadas, 0);
            } catch (erro) {
                notificarErro(
                    extrairMensagemErro(erro, "Não foi possível carregar as músicas do álbum.")
                );
            }
        },
        [tocarLista]
    );

    const proximaFaixa = useCallback(async () => {
        if (fila.length === 0) return;
        const proximo = indiceAtual + 1;
        if (proximo < fila.length) {
            setIndiceAtual(proximo);
            await carregarEReproduzir(fila[proximo]);
        } else {
            limparElementoAudio();
            tempoSimuladoRef.current = 0;
            setTocando(false);
            setTempoAtual(0);
        }
    }, [fila, indiceAtual, carregarEReproduzir, limparElementoAudio]);

    const faixaAnterior = useCallback(async () => {
        if (fila.length === 0) return;

        if (modoSilencioso) {
            if (tempoSimuladoRef.current > 3) {
                tempoSimuladoRef.current = 0;
                setTempoAtual(0);
                return;
            }
        } else {
            const audio = audioRef.current;
            if (audio && audio.currentTime > 3) {
                audio.currentTime = 0;
                setTempoAtual(0);
                return;
            }
        }

        const anterior = indiceAtual - 1;
        if (anterior >= 0) {
            setIndiceAtual(anterior);
            await carregarEReproduzir(fila[anterior]);
        } else {
            tempoSimuladoRef.current = 0;
            setTempoAtual(0);
            if (audioRef.current) {
                audioRef.current.currentTime = 0;
            }
        }
    }, [fila, indiceAtual, modoSilencioso, carregarEReproduzir]);

    const buscarTempo = useCallback(
        (segundos: number) => {
            const valor = Math.max(0, segundos);
            if (modoSilencioso) {
                tempoSimuladoRef.current = valor;
                setTempoAtual(valor);
                return;
            }

            const audio = audioRef.current;
            if (!audio) return;
            audio.currentTime = valor;
            setTempoAtual(valor);
        },
        [modoSilencioso]
    );

    const alterarVolume = useCallback((valor: number) => {
        const clamped = Math.max(0, Math.min(1, valor));
        setVolume(clamped);
        if (clamped > 0) setMudo(false);
        if (audioRef.current) {
            audioRef.current.volume = clamped;
            audioRef.current.muted = clamped === 0;
        }
    }, []);

    const alternarMudo = useCallback(() => {
        setMudo((prev) => {
            const proximo = !prev;
            if (audioRef.current) {
                audioRef.current.muted = proximo;
            }
            return proximo;
        });
    }, []);

    const pararPlayer = useCallback(() => {
        requisicaoIdRef.current += 1;
        const audio = audioRef.current;
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
            audio.removeAttribute("src");
            audio.load();
        }
        tempoSimuladoRef.current = 0;
        setModoSilencioso(false);
        setTocando(false);
        setCarregandoAudio(false);
        setTempoAtual(0);
        setDuracaoAudio(0);
        setFila([]);
        setIndiceAtual(-1);
    }, []);

    useEffect(() => {
        function aoEncerrarSessao() {
            pararPlayer();
        }

        window.addEventListener("sessaoEncerrada", aoEncerrarSessao);
        return () => {
            window.removeEventListener("sessaoEncerrada", aoEncerrarSessao);
        };
    }, [pararPlayer]);

    // Cronômetro do modo silencioso simulado (1 segundo por tick)
    useEffect(() => {
        if (!modoSilencioso || !tocando || !musicaAtual) return;

        const duracaoAlvo =
            duracaoAudio > 0 ? duracaoAudio : timeOnlyParaSegundos(musicaAtual.duracao) || 180;

        const intervalo = window.setInterval(() => {
            const proximoTempo = tempoSimuladoRef.current + 1;
            if (proximoTempo >= duracaoAlvo) {
                window.clearInterval(intervalo);
                tempoSimuladoRef.current = duracaoAlvo;
                setTempoAtual(duracaoAlvo);
                void proximaFaixa();
            } else {
                tempoSimuladoRef.current = proximoTempo;
                setTempoAtual(proximoTempo);
            }
        }, 1000);

        return () => window.clearInterval(intervalo);
    }, [modoSilencioso, tocando, musicaAtual, duracaoAudio, proximaFaixa]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
            audioRef.current.muted = mudo;
        }
    }, [volume, mudo]);

    return (
        <PlayerContext.Provider
            value={{
                fila,
                indiceAtual,
                musicaAtual,
                tocando,
                carregandoAudio,
                modoSilencioso,
                tempoAtual,
                duracaoAudio,
                volume,
                mudo,
                tocarMusica,
                tocarLista,
                tocarAlbum,
                alternarPlayPause,
                proximaFaixa,
                faixaAnterior,
                buscarTempo,
                alterarVolume,
                alternarMudo,
                pararPlayer,
            }}
        >
            {children}

            <audio
                ref={audioRef}
                preload="metadata"
                onTimeUpdate={(e) => {
                    if (!modoSilencioso) {
                        setTempoAtual(e.currentTarget.currentTime);
                    }
                }}
                onLoadedMetadata={(e) => {
                    if (!modoSilencioso) {
                        setDuracaoAudio(e.currentTarget.duration || 0);
                    }
                }}
                onDurationChange={(e) => {
                    if (!modoSilencioso) {
                        setDuracaoAudio(e.currentTarget.duration || 0);
                    }
                }}
                onEnded={() => {
                    if (!modoSilencioso) {
                        void proximaFaixa();
                    }
                }}
                onError={() => {
                    if (!modoSilencioso && musicaAtual) {
                        ativarModoSilencioso(musicaAtual);
                    }
                }}
            />
        </PlayerContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer(): PlayerContextValue {
    const ctx = useContext(PlayerContext);
    if (!ctx) {
        throw new Error("usePlayer deve ser usado dentro de PlayerProvider.");
    }
    return ctx;
}

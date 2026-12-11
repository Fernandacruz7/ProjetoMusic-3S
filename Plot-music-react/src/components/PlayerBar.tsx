import { usePlayer } from "../contexts/PlayerContext";
import { formatarSegundos, timeOnlyParaSegundos } from "../services/audioResolver";
import { formatarDuracaoTimeOnly } from "../services/formatadores";
import ImagemFallback from "./ImagemFallback";
import "./PlayerBar.css";

function PlayerBar() {
    const {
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
        alternarPlayPause,
        proximaFaixa,
        faixaAnterior,
        buscarTempo,
        alterarVolume,
        alternarMudo,
        pararPlayer,
    } = usePlayer();

    if (!musicaAtual) {
        return null;
    }

    const duracaoApi = timeOnlyParaSegundos(musicaAtual.duracao);
    const duracaoSlider = duracaoAudio > 0 ? duracaoAudio : duracaoApi || 1;
    const percentual = Math.min(100, Math.max(0, (tempoAtual / duracaoSlider) * 100));

    return (
        <aside className="player-bar" aria-label="Reprodutor de música Vybe Music">
            {/* ESQUERDA: CAPA + INFORMAÇÕES */}
            <div className="player-info">
                <div className="player-capa">
                    <ImagemFallback
                        src={musicaAtual.album?.imagemURL}
                        alt={musicaAtual.titulo || "Capa do álbum"}
                        icone="fa-solid fa-music"
                        textoFallback=""
                    />
                </div>

                <div className="player-meta">
                    <div className="player-titulo-linha">
                        <strong>{musicaAtual.titulo || "Faixa sem título"}</strong>
                        {modoSilencioso && (
                            <span
                                className="player-badge-silencioso"
                                title="Adicione o arquivo .mp3 correspondente na pasta public/audios/"
                            >
                                Sem arquivo MP3 local
                            </span>
                        )}
                    </div>
                    <span>
                        {musicaAtual.artista?.nome || `Artista #${musicaAtual.idArtista}`}
                        {musicaAtual.album?.titulo ? ` • ${musicaAtual.album.titulo}` : ""}
                    </span>
                </div>
            </div>

            {/* CENTRO: CONTROLES + PROGRESSO */}
            <div className="player-centro">
                <div className="player-controles">
                    <button
                        type="button"
                        className="player-btn-sec"
                        title="Faixa anterior"
                        onClick={() => void faixaAnterior()}
                    >
                        <i className="fa-solid fa-backward-step"></i>
                    </button>

                    <button
                        type="button"
                        className="player-btn-play"
                        title={tocando ? "Pausar" : "Reproduzir"}
                        onClick={() => void alternarPlayPause()}
                    >
                        {carregandoAudio ? (
                            <i className="fa-solid fa-spinner fa-spin"></i>
                        ) : tocando ? (
                            <i className="fa-solid fa-pause"></i>
                        ) : (
                            <i className="fa-solid fa-play"></i>
                        )}
                    </button>

                    <button
                        type="button"
                        className="player-btn-sec"
                        title="Próxima faixa"
                        disabled={indiceAtual >= fila.length - 1}
                        onClick={() => void proximaFaixa()}
                    >
                        <i className="fa-solid fa-forward-step"></i>
                    </button>
                </div>

                <div className="player-progresso">
                    <span className="player-tempo">{formatarSegundos(tempoAtual)}</span>
                    <input
                        type="range"
                        aria-label="Progresso da música"
                        min={0}
                        max={duracaoSlider}
                        step={modoSilencioso ? 1 : 0.5}
                        value={Math.min(tempoAtual, duracaoSlider)}
                        onChange={(e) => buscarTempo(Number(e.target.value))}
                        style={{
                            background: `linear-gradient(90deg, var(--esmeralda) ${percentual}%, #262A4D ${percentual}%)`,
                        }}
                    />
                    <span className="player-tempo">
                        {duracaoAudio > 0
                            ? formatarSegundos(duracaoAudio)
                            : musicaAtual.duracao
                              ? formatarDuracaoTimeOnly(musicaAtual.duracao)
                              : "00:00"}
                    </span>
                </div>
            </div>

            {/* DIREITA: FILA + VOLUME + FECHAR */}
            <div className="player-direita">
                {fila.length > 1 && (
                    <span className="player-fila-info">
                        <i className="fa-solid fa-list-ol"></i>
                        {indiceAtual + 1}/{fila.length}
                    </span>
                )}

                <button
                    type="button"
                    className="player-btn-sec"
                    title={mudo || volume === 0 ? "Ativar som" : "Silenciar"}
                    onClick={alternarMudo}
                >
                    <i
                        className={
                            mudo || volume === 0
                                ? "fa-solid fa-volume-xmark"
                                : volume < 0.5
                                  ? "fa-solid fa-volume-low"
                                  : "fa-solid fa-volume-high"
                        }
                    ></i>
                </button>

                <input
                    type="range"
                    className="player-volume"
                    aria-label="Controle de volume"
                    min={0}
                    max={1}
                    step={0.02}
                    value={mudo ? 0 : volume}
                    onChange={(e) => alterarVolume(Number(e.target.value))}
                />

                <button
                    type="button"
                    className="player-btn-sec player-btn-fechar"
                    title="Parar e fechar player"
                    aria-label="Parar e fechar player"
                    onClick={pararPlayer}
                >
                    <i className="fa-solid fa-xmark"></i>
                </button>
            </div>
        </aside>
    );
}

export default PlayerBar;

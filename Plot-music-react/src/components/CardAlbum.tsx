import { Link } from "react-router-dom";
import { usePlayer } from "../contexts/PlayerContext";
import type { Album } from "../types/album";
import ImagemFallback from "./ImagemFallback";

interface Props {
    album: Album;
}

function CardAlbum({ album }: Props) {
    const { musicaAtual, tocando, tocarAlbum, alternarPlayPause } = usePlayer();
    const albumTocando = musicaAtual?.idAlbum === album.idAlbum;

    function aoClicarPlay(evento: React.MouseEvent<HTMLButtonElement>) {
        evento.preventDefault();
        evento.stopPropagation();

        if (albumTocando) {
            void alternarPlayPause();
        } else {
            void tocarAlbum(album);
        }
    }

    return (
        <article className="card-album-streaming">
            <Link to={`/albuns/${album.idAlbum}`} className="card-album-capa-link">
                <div className="card-album-capa">
                    <ImagemFallback
                        src={album.imagemURL}
                        alt={`Capa do álbum ${album.titulo || "Sem título"}`}
                        icone="fa-solid fa-compact-disc"
                        textoFallback="Sem capa"
                    />
                    <button
                        type="button"
                        className="card-hover-play"
                        title={albumTocando && tocando ? "Pausar álbum" : "Tocar álbum"}
                        aria-label={`Tocar álbum ${album.titulo || ""}`}
                        onClick={aoClicarPlay}
                    >
                        <i
                            className={
                                albumTocando && tocando
                                    ? "fa-solid fa-pause"
                                    : "fa-solid fa-play"
                            }
                        ></i>
                    </button>
                </div>
            </Link>
            <div className="card-album-corpo">
                <Link to={`/albuns/${album.idAlbum}`} className="card-album-titulo">
                    <h3>{album.titulo || "Álbum sem título"}</h3>
                </Link>
                <p className="card-album-sub">
                    {album.artista?.nome || `Artista #${album.idArtista}`} •{" "}
                    <span>{album.anoLancamento}</span>
                </p>
            </div>
        </article>
    );
}

export default CardAlbum;

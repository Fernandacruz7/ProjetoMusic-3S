import { Link } from "react-router-dom";
import type { Artista } from "../types/artista";
import ImagemFallback from "./ImagemFallback";

interface Props {
    artista: Artista;
}

function CardArtista({ artista }: Props) {
    return (
        <article className="card-artista-streaming">
            <Link to={`/artistas/${artista.idArtista}`} className="card-artista-link">
                <div className="card-artista-foto">
                    <ImagemFallback
                        src={artista.imagemURL}
                        alt={artista.nome}
                        icone="fa-solid fa-microphone-lines"
                        textoFallback="Sem foto"
                    />
                </div>
                <h3>{artista.nome}</h3>
                <span>Artista</span>
            </Link>
        </article>
    );
}

export default CardArtista;

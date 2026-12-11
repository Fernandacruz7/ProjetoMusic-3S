import type { Artista } from "./artista";

export interface Album {
    idAlbum: number;
    idArtista: number;
    titulo: string | null;
    anoLancamento: number;
    imagemURL: string | null;
    artista?: Artista | null;
}

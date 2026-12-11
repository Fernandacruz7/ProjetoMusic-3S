import type { Album } from "./album";
import type { Artista } from "./artista";
import type { Genero } from "./genero";

export interface Musica {
    idMusica: number;
    idAlbum: number;
    idArtista: number;
    idGenero: number;
    titulo: string | null;
    duracao: string; // Formato TimeOnly retornado pela API: "HH:mm:ss"
    album?: Album | null;
    artista?: Artista | null;
    genero?: Genero | null;
}

export interface MusicaDTO {
    titulo: string;
    duracao: string; // Formato TimeOnly esperado pela API: "HH:mm:ss"
    idAlbum: number;
    idArtista: number;
    idGenero: number;
}

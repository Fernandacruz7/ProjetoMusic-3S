export interface ArtistaMusic {
    idArtista: number;
    nome: string;
    imagemURL: string | null;
}

export interface AlbumMusic {
    idAlbum: number;
    idArtista: number;
    titulo: string | null;
    anoLancamento: number;
    imagemURL: string | null;
    artista?: ArtistaMusic | null;
}

export interface MusicaMusic {
    idMusica: number;
    idAlbum: number;
    idArtista: number;
    idGenero: number;
    titulo: string | null;
    duracao: string;
    album?: AlbumMusic | null;
    artista?: ArtistaMusic | null;
}

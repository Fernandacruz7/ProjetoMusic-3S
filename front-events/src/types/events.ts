export interface UsuarioEventos {
    idUsuario: number;
    nome: string;
    email: string;
    perfil: string;
    idUsuarioPrincipal?: number | null;
}

export interface LoginResposta {
    token: string;
    expiracaoUtc: string;
    usuario: UsuarioEventos;
}

export interface LetraMusica {
    idLetra: number;
    idMusica: number;
    idUsuario: number;
    conteudo: string;
    compositores: string | null;
    usuario?: UsuarioEventos | null;
}

export interface LetraMusicaDTO {
    idMusica: number;
    idUsuario?: number;
    conteudo: string;
    compositores?: string | null;
}

export interface ShowEvento {
    idShow: number;
    idArtista: number;
    idUsuario: number;
    tituloTurne: string;
    dataHora: string;
    cidade: string;
    localEvento: string;
    precoIngresso: number | null;
    status: string | null;
    usuario?: UsuarioEventos | null;
}

export interface ShowDTO {
    idArtista: number;
    idUsuario?: number;
    tituloTurne: string;
    dataHora: string;
    cidade: string;
    localEvento: string;
    precoIngresso: number | null;
    status?: string | null;
}

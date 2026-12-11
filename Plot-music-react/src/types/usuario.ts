export interface UsuarioResposta {
    idUsuario: number;
    nome: string;
    email: string;
    perfil: string;
    dataCriacao: string;
}

export interface UsuarioCadastroDTO {
    nome: string;
    email: string;
    senha: string;
    idPerfil?: number;
}

export interface UsuarioAtualizacaoDTO {
    nome: string;
    email: string;
    senha?: string | null;
    idPerfil: number;
}

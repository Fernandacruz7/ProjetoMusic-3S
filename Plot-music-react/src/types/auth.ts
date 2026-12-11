import type { UsuarioResposta } from "./usuario";

export interface LoginDTO {
    email: string;
    senha: string;
}

export interface RespostaLogin {
    token: string;
    expiracaoUtc: string;
    usuario: UsuarioResposta;
}

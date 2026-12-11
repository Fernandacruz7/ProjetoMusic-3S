import type {
    UsuarioAtualizacaoDTO,
    UsuarioCadastroDTO,
    UsuarioResposta,
} from "../types/usuario";
import { api } from "./api";

export async function listarUsuarios(): Promise<UsuarioResposta[]> {
    const resposta = await api.get<UsuarioResposta[]>("Usuario");
    return resposta.data;
}

export async function buscarUsuarioPorId(id: number): Promise<UsuarioResposta> {
    const resposta = await api.get<UsuarioResposta>(`Usuario/${id}`);
    return resposta.data;
}

export async function cadastrarUsuario(dados: UsuarioCadastroDTO): Promise<UsuarioResposta> {
    const resposta = await api.post<UsuarioResposta>("Usuario", dados);
    return resposta.data;
}

export async function editarUsuario(id: number, dados: UsuarioAtualizacaoDTO): Promise<void> {
    await api.put(`Usuario/${id}`, dados);
}

export async function excluirUsuario(id: number): Promise<void> {
    await api.delete(`Usuario/${id}`);
}

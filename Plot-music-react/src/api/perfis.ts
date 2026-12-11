import type { Perfil, PerfilDTO } from "../types/perfil";
import { api } from "./api";

export async function listarPerfis(): Promise<Perfil[]> {
    const resposta = await api.get<Perfil[]>("Perfil");
    return resposta.data;
}

export async function buscarPerfilPorId(id: number): Promise<Perfil> {
    const resposta = await api.get<Perfil>(`Perfil/${id}`);
    return resposta.data;
}

export async function cadastrarPerfil(dados: PerfilDTO): Promise<Perfil> {
    const resposta = await api.post<Perfil>("Perfil", dados);
    return resposta.data;
}

export async function editarPerfil(id: number, dados: PerfilDTO): Promise<void> {
    await api.put(`Perfil/${id}`, dados);
}

export async function excluirPerfil(id: number): Promise<void> {
    await api.delete(`Perfil/${id}`);
}

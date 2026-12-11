import type { Genero, GeneroDTO } from "../types/genero";
import { api } from "./api";

export async function listarGeneros(): Promise<Genero[]> {
    const resposta = await api.get<Genero[]>("Genero");
    return resposta.data;
}

export async function buscarGeneroPorId(id: number): Promise<Genero> {
    const resposta = await api.get<Genero>(`Genero/${id}`);
    return resposta.data;
}

export async function cadastrarGenero(dados: GeneroDTO): Promise<Genero> {
    const resposta = await api.post<Genero>("Genero", dados);
    return resposta.data;
}

export async function editarGenero(id: number, dados: GeneroDTO): Promise<void> {
    await api.put(`Genero/${id}`, dados);
}

export async function excluirGenero(id: number): Promise<void> {
    await api.delete(`Genero/${id}`);
}

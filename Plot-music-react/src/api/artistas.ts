import type { Artista } from "../types/artista";
import type { RespostaPaginada } from "../types/paginacao";
import { api } from "./api";
import { normalizarArtista, normalizarRespostaPaginada } from "./normalizadores";

export async function listarArtistas(
    pagina: number = 1,
    tamanhoPagina: number = 10,
    busca: string = ""
): Promise<RespostaPaginada<Artista>> {
    const resposta = await api.get("Artista", {
        params: {
            pagina,
            tamanhoPagina,
            busca: busca.trim() || undefined,
        },
    });
    return normalizarRespostaPaginada(
        resposta.data,
        normalizarArtista,
        pagina,
        tamanhoPagina
    );
}

export async function buscarArtistaPorId(id: number): Promise<Artista> {
    const resposta = await api.get(`Artista/${id}`);
    return normalizarArtista(resposta.data);
}

export async function cadastrarArtista(dados: FormData): Promise<Artista> {
    const resposta = await api.post("Artista", dados);
    return normalizarArtista(resposta.data);
}

export async function editarArtista(id: number, dados: FormData): Promise<void> {
    await api.put(`Artista/${id}`, dados);
}

export async function excluirArtista(id: number): Promise<void> {
    await api.delete(`Artista/${id}`);
}

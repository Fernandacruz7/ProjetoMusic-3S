import type { Album } from "../types/album";
import type { RespostaPaginada } from "../types/paginacao";
import { api } from "./api";
import { normalizarAlbum, normalizarRespostaPaginada } from "./normalizadores";

export async function listarAlbuns(
    pagina: number = 1,
    tamanhoPagina: number = 10,
    busca: string = ""
): Promise<RespostaPaginada<Album>> {
    const resposta = await api.get("Album", {
        params: {
            pagina,
            tamanhoPagina,
            busca: busca.trim() || undefined,
        },
    });
    return normalizarRespostaPaginada(
        resposta.data,
        normalizarAlbum,
        pagina,
        tamanhoPagina
    );
}

export async function buscarAlbumPorId(id: number): Promise<Album> {
    const resposta = await api.get(`Album/${id}`);
    return normalizarAlbum(resposta.data);
}

export async function listarAlbunsPorArtista(idArtista: number): Promise<Album[]> {
    const resposta = await api.get(`Album/artista/${idArtista}`);
    const lista = Array.isArray(resposta.data) ? resposta.data : [];
    return lista.map(normalizarAlbum);
}

export async function cadastrarAlbum(dados: FormData): Promise<Album> {
    const resposta = await api.post("Album", dados);
    return normalizarAlbum(resposta.data);
}

export async function editarAlbum(id: number, dados: FormData): Promise<void> {
    await api.put(`Album/${id}`, dados);
}

export async function excluirAlbum(id: number): Promise<void> {
    await api.delete(`Album/${id}`);
}

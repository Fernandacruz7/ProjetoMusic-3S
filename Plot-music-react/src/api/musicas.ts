import type { Musica, MusicaDTO } from "../types/musica";
import type { RespostaPaginada } from "../types/paginacao";
import { api } from "./api";
import { normalizarMusica, normalizarRespostaPaginada } from "./normalizadores";

export async function listarMusicas(
    pagina: number = 1,
    tamanhoPagina: number = 10,
    busca: string = ""
): Promise<RespostaPaginada<Musica>> {
    const resposta = await api.get("Musica", {
        params: {
            pagina,
            tamanhoPagina,
            busca: busca.trim() || undefined,
        },
    });
    return normalizarRespostaPaginada(
        resposta.data,
        normalizarMusica,
        pagina,
        tamanhoPagina
    );
}

export async function buscarMusicaPorId(id: number): Promise<Musica> {
    const resposta = await api.get(`Musica/${id}`);
    return normalizarMusica(resposta.data);
}

export async function listarMusicasPorAlbum(idAlbum: number): Promise<Musica[]> {
    const resposta = await api.get(`Musica/album/${idAlbum}`);
    const lista = Array.isArray(resposta.data) ? resposta.data : [];
    return lista.map(normalizarMusica);
}

export async function listarMusicasPorArtista(idArtista: number): Promise<Musica[]> {
    const resposta = await api.get(`Musica/artista/${idArtista}`);
    const lista = Array.isArray(resposta.data) ? resposta.data : [];
    return lista.map(normalizarMusica);
}

export async function cadastrarMusica(dados: MusicaDTO): Promise<Musica> {
    const resposta = await api.post("Musica", dados);
    return normalizarMusica(resposta.data);
}

export async function editarMusica(id: number, dados: MusicaDTO): Promise<void> {
    await api.put(`Musica/${id}`, dados);
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`Musica/${id}`);
}

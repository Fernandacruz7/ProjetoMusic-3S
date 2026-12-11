import type { Album } from "../types/album";
import type { Artista } from "../types/artista";
import type { Musica } from "../types/musica";
import type { RespostaPaginada } from "../types/paginacao";

type ObjetoGenerico = Record<string, unknown>;

export function extrairImagemUrl(obj: ObjetoGenerico | null | undefined): string | null {
    if (!obj) return null;
    const valor = obj.imagemURL ?? obj.imagemUrl ?? obj.ImagemURL;
    return typeof valor === "string" && valor.trim() ? valor.trim() : null;
}

export function normalizarArtista(raw: Artista & ObjetoGenerico): Artista {
    return {
        idArtista: Number(raw.idArtista ?? raw.IdArtista ?? 0),
        nome: String(raw.nome ?? raw.Nome ?? ""),
        imagemURL: extrairImagemUrl(raw),
    };
}

export function normalizarAlbum(raw: Album & ObjetoGenerico): Album {
    const artistaBruto = (raw.artista ?? raw.Artista) as (Artista & ObjetoGenerico) | null | undefined;
    return {
        idAlbum: Number(raw.idAlbum ?? raw.IdAlbum ?? 0),
        idArtista: Number(raw.idArtista ?? raw.IdArtista ?? 0),
        titulo: (raw.titulo ?? raw.Titulo ?? null) as string | null,
        anoLancamento: Number(raw.anoLancamento ?? raw.AnoLancamento ?? 0),
        imagemURL: extrairImagemUrl(raw),
        artista: artistaBruto ? normalizarArtista(artistaBruto) : null,
    };
}

export function normalizarMusica(raw: Musica & ObjetoGenerico): Musica {
    const albumBruto = (raw.album ?? raw.Album) as (Album & ObjetoGenerico) | null | undefined;
    const artistaBruto = (raw.artista ?? raw.Artista) as (Artista & ObjetoGenerico) | null | undefined;
    const generoBruto = (raw.genero ?? raw.Genero) as Musica["genero"];

    const tituloBruto = raw.titulo ?? raw.Titulo;

    return {
        idMusica: Number(raw.idMusica ?? raw.IdMusica ?? 0),
        idAlbum: Number(raw.idAlbum ?? raw.IdAlbum ?? 0),
        idArtista: Number(raw.idArtista ?? raw.IdArtista ?? 0),
        idGenero: Number(raw.idGenero ?? raw.IdGenero ?? 0),
        titulo: typeof tituloBruto === "string" ? tituloBruto.trim() : null,
        duracao: String(raw.duracao ?? raw.Duracao ?? "00:00:00"),
        album: albumBruto ? normalizarAlbum(albumBruto) : null,
        artista: artistaBruto ? normalizarArtista(artistaBruto) : null,
        genero: generoBruto ?? null,
    };
}

export function normalizarRespostaPaginada<TInput, TOutput>(
    data: unknown,
    normalizador: (item: TInput) => TOutput,
    paginaPadrao: number,
    tamanhoPadrao: number
): RespostaPaginada<TOutput> {
    if (Array.isArray(data)) {
        const items = (data as TInput[]).map(normalizador);
        return {
            items,
            total: items.length,
            pagina: paginaPadrao,
            tamanhoPagina: tamanhoPadrao,
        };
    }

    const obj = (data ?? {}) as ObjetoGenerico;
    const listaBruta = (obj.items ?? obj.Items ?? obj.itens ?? []) as TInput[];
    const items = Array.isArray(listaBruta) ? listaBruta.map(normalizador) : [];

    return {
        items,
        total: Number(obj.total ?? obj.Total ?? items.length),
        pagina: Number(obj.pagina ?? obj.Pagina ?? paginaPadrao),
        tamanhoPagina: Number(obj.tamanhoPagina ?? obj.TamanhoPagina ?? tamanhoPadrao),
    };
}

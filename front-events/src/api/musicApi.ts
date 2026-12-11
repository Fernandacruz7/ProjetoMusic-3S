import axios from "axios";
import { normalizarPerfil } from "../services/sessaoService";
import type { LoginResposta } from "../types/events";
import type { AlbumMusic, ArtistaMusic, MusicaMusic } from "../types/music";
import {
    TIMEOUT_PADRAO_MS,
    getComTimeout,
    postComTimeout,
    resolverBaseUrl,
    resolverUrlExibicao,
} from "./httpHelpers";

type Obj = Record<string, unknown>;

const rawBaseUrl = import.meta.env.VITE_MUSIC_API_URL;
export const MUSIC_API_BASE_URL = resolverBaseUrl(rawBaseUrl, "/proxy-music");
export const MUSIC_API_CONFIGURED_URL = resolverUrlExibicao(
    rawBaseUrl,
    "/proxy-music"
);
export const MUSIC_API_TEST_URL = `${MUSIC_API_CONFIGURED_URL}/Artista?pagina=1&tamanhoPagina=1`;

// Sem headers customizados para evitar preflight CORS (OPTIONS) em requisições GET
export const musicClient = axios.create({
    baseURL: MUSIC_API_BASE_URL,
    timeout: TIMEOUT_PADRAO_MS,
});

function extrairImagem(obj: Obj | null | undefined): string | null {
    if (!obj) return null;
    const valor = obj.imagemURL ?? obj.imagemUrl ?? obj.ImagemURL;
    return typeof valor === "string" && valor.trim() ? valor.trim() : null;
}

export function normalizarArtista(raw: Obj): ArtistaMusic {
    return {
        idArtista: Number(raw.idArtista ?? raw.IdArtista ?? 0),
        nome: String(raw.nome ?? raw.Nome ?? ""),
        imagemURL: extrairImagem(raw),
    };
}

export function normalizarAlbum(raw: Obj): AlbumMusic {
    const artista = (raw.artista ?? raw.Artista) as Obj | null | undefined;
    return {
        idAlbum: Number(raw.idAlbum ?? raw.IdAlbum ?? 0),
        idArtista: Number(raw.idArtista ?? raw.IdArtista ?? 0),
        titulo: (raw.titulo ?? raw.Titulo ?? null) as string | null,
        anoLancamento: Number(raw.anoLancamento ?? raw.AnoLancamento ?? 0),
        imagemURL: extrairImagem(raw),
        artista: artista ? normalizarArtista(artista) : null,
    };
}

export function normalizarMusica(raw: Obj): MusicaMusic {
    const album = (raw.album ?? raw.Album) as Obj | null | undefined;
    const artista = (raw.artista ?? raw.Artista) as Obj | null | undefined;
    const titulo = raw.titulo ?? raw.Titulo;
    return {
        idMusica: Number(raw.idMusica ?? raw.IdMusica ?? 0),
        idAlbum: Number(raw.idAlbum ?? raw.IdAlbum ?? 0),
        idArtista: Number(raw.idArtista ?? raw.IdArtista ?? 0),
        idGenero: Number(raw.idGenero ?? raw.IdGenero ?? 0),
        titulo: typeof titulo === "string" ? titulo.trim() : null,
        duracao: String(raw.duracao ?? raw.Duracao ?? "00:00:00"),
        album: album ? normalizarAlbum(album) : null,
        artista: artista ? normalizarArtista(artista) : null,
    };
}

function extrairListaPaginada<T>(
    data: unknown,
    normalizador: (item: Obj) => T
): { items: T[]; total: number } {
    if (Array.isArray(data)) {
        const items = data.map((item) => normalizador(item as Obj));
        return { items, total: items.length };
    }
    const obj = (data ?? {}) as Obj;
    const lista = (obj.items ?? obj.Items ?? obj.itens ?? []) as Obj[];
    const items = Array.isArray(lista) ? lista.map(normalizador) : [];
    return {
        items,
        total: Number(obj.total ?? obj.Total ?? items.length),
    };
}

export async function testarConexaoCatalogo(): Promise<void> {
    await getComTimeout(musicClient, "/Artista", {
        params: { pagina: 1, tamanhoPagina: 1 },
    });
}

export async function listarTodosArtistas(): Promise<ArtistaMusic[]> {
    const tamanhoPagina = 100;
    let pagina = 1;
    const acumulados: ArtistaMusic[] = [];

    while (true) {
        const data = await getComTimeout<unknown>(musicClient, "/Artista", {
            params: { pagina, tamanhoPagina },
        });
        const { items, total } = extrairListaPaginada(data, normalizarArtista);
        acumulados.push(...items);
        if (acumulados.length >= total || items.length < tamanhoPagina) break;
        pagina += 1;
    }

    return acumulados;
}

export async function listarTodasMusicas(): Promise<MusicaMusic[]> {
    const tamanhoPagina = 100;
    let pagina = 1;
    const acumulados: MusicaMusic[] = [];

    while (true) {
        const data = await getComTimeout<unknown>(musicClient, "/Musica", {
            params: { pagina, tamanhoPagina },
        });
        const { items, total } = extrairListaPaginada(data, normalizarMusica);
        acumulados.push(...items);
        if (acumulados.length >= total || items.length < tamanhoPagina) break;
        pagina += 1;
    }

    return acumulados;
}

export async function buscarMusicaDetalhada(idMusica: number): Promise<MusicaMusic> {
    const data = await getComTimeout<Obj>(musicClient, `/Musica/${idMusica}`);
    const musica = normalizarMusica(data);

    const [album, artista] = await Promise.all([
        !musica.album && musica.idAlbum > 0
            ? getComTimeout<Obj>(musicClient, `/Album/${musica.idAlbum}`)
                  .then((r) => normalizarAlbum(r))
                  .catch(() => null)
            : Promise.resolve(musica.album ?? null),
        !musica.artista && musica.idArtista > 0
            ? getComTimeout<Obj>(musicClient, `/Artista/${musica.idArtista}`)
                  .then((r) => normalizarArtista(r))
                  .catch(() => null)
            : Promise.resolve(musica.artista ?? null),
    ]);

    return {
        ...musica,
        album,
        artista,
    };
}

function normalizarRespostaLoginPrincipal(raw: Obj): LoginResposta {
    const usuarioBruto = (raw.usuario ?? raw.Usuario ?? {}) as Obj;
    return {
        token: String(raw.token ?? raw.Token ?? ""),
        expiracaoUtc: String(raw.expiracaoUtc ?? raw.ExpiracaoUtc ?? ""),
        usuario: {
            idUsuario: Number(usuarioBruto.idUsuario ?? usuarioBruto.IdUsuario ?? 0),
            nome: String(usuarioBruto.nome ?? usuarioBruto.Nome ?? "Usuário Vybe"),
            email: String(usuarioBruto.email ?? usuarioBruto.Email ?? ""),
            perfil: normalizarPerfil(
                String(usuarioBruto.perfil ?? usuarioBruto.Perfil ?? "Usuario")
            ),
            idUsuarioPrincipal:
                usuarioBruto.idUsuarioPrincipal !== undefined &&
                usuarioBruto.idUsuarioPrincipal !== null
                    ? Number(usuarioBruto.idUsuarioPrincipal)
                    : undefined,
        },
    };
}

export async function loginPrincipal(
    email: string,
    senha: string
): Promise<LoginResposta> {
    const payload = { email: email.trim(), senha };
    const rotas = ["/Login", "/Auth/login", "/Usuario/login"];

    let ultimoErro: unknown;
    for (const rota of rotas) {
        try {
            const data = await postComTimeout<Obj>(musicClient, rota, payload, 10000);
            return normalizarRespostaLoginPrincipal(data);
        } catch (erro) {
            ultimoErro = erro;
            if (axios.isAxiosError(erro) && erro.response?.status === 404) {
                continue;
            }
            throw erro;
        }
    }

    throw ultimoErro;
}

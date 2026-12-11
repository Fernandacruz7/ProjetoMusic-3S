import axios, { AxiosHeaders } from "axios";
import {
    encerrarSessao,
    limparTokenEventsApi,
    obterOrigemSessao,
    obterToken,
    obterTokenEventsApi,
} from "../services/sessaoService";
import type {
    LetraMusica,
    LetraMusicaDTO,
    LoginResposta,
    ShowDTO,
    ShowEvento,
} from "../types/events";
import {
    getComTimeout,
    postComTimeout,
    resolverUrlExibicao,
} from "./httpHelpers";

export const EVENTS_TIMEOUT_MS = 30000;

const rawBaseUrl = import.meta.env.VITE_EVENTS_API_URL?.trim();
export const EVENTS_API_BASE_URL = rawBaseUrl || resolverUrlExibicao(
    rawBaseUrl,
    "/proxy-events"
);
export const EVENTS_API_CONFIGURED_URL = EVENTS_API_BASE_URL;
export const EVENTS_API_TEST_URL = `${EVENTS_API_CONFIGURED_URL}/Show`;

export const eventsClient = axios.create({
    baseURL: EVENTS_API_BASE_URL,
    timeout: EVENTS_TIMEOUT_MS,
    headers: {
        "Content-Type": "application/json",
        "X-Tunnel-Skip-AntiPhishing-Page": "true",
    },
});

eventsClient.interceptors.request.use((config) => {
    const token = obterTokenEventsApi() || obterToken();
    const headers = AxiosHeaders.from(config.headers);
    headers.set("Content-Type", "application/json");
    headers.set("X-Tunnel-Skip-AntiPhishing-Page", "true");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    config.headers = headers;
    return config;
});

eventsClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const url = (error.config?.url ?? "").toLowerCase();
            if (!url.includes("auth/login") && !url.includes("/login") && obterToken()) {
                if (obterOrigemSessao() === "events") {
                    encerrarSessao();
                } else {
                    limparTokenEventsApi();
                }
            }
        }
        return Promise.reject(error);
    }
);

function normalizarDataIso(dataHora: string): string {
    const limpa = dataHora.trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(limpa)) {
        return `${limpa}:00`;
    }
    const parsed = new Date(limpa);
    if (!Number.isNaN(parsed.getTime()) && !limpa.includes("T")) {
        return parsed.toISOString();
    }
    return limpa;
}

export async function loginEventos(
    email: string,
    senha: string
): Promise<LoginResposta> {
    const payload = { email: email.trim(), senha };
    const rotas = ["/Auth/login", "/Usuario/login", "/Login"];

    let ultimoErro: unknown;
    for (const rota of rotas) {
        try {
            return await postComTimeout<LoginResposta>(
                eventsClient,
                rota,
                payload,
                EVENTS_TIMEOUT_MS
            );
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

export async function listarLetras(): Promise<LetraMusica[]> {
    const data = await getComTimeout<LetraMusica[]>(
        eventsClient,
        "/LetraMusica",
        undefined,
        EVENTS_TIMEOUT_MS
    );
    return Array.isArray(data) ? data : [];
}

export async function buscarLetraPorMusica(
    idMusica: number
): Promise<LetraMusica | null> {
    try {
        return await getComTimeout<LetraMusica>(
            eventsClient,
            `/LetraMusica/musica/${idMusica}`,
            undefined,
            EVENTS_TIMEOUT_MS
        );
    } catch (erro) {
        if (axios.isAxiosError(erro) && erro.response?.status === 404) {
            return null;
        }
        throw erro;
    }
}

export async function cadastrarLetra(dados: LetraMusicaDTO): Promise<LetraMusica> {
    const payload: LetraMusicaDTO = {
        idMusica: Number(dados.idMusica),
        idUsuario: dados.idUsuario && dados.idUsuario > 0 ? Number(dados.idUsuario) : undefined,
        conteudo: dados.conteudo.trim(),
        compositores: dados.compositores?.trim() || null,
    };
    const resp = await eventsClient.post<LetraMusica>("/LetraMusica", payload);
    return resp.data;
}

export async function editarLetra(
    id: number,
    dados: LetraMusicaDTO
): Promise<LetraMusica> {
    const payload: LetraMusicaDTO = {
        idMusica: Number(dados.idMusica),
        idUsuario: dados.idUsuario && dados.idUsuario > 0 ? Number(dados.idUsuario) : undefined,
        conteudo: dados.conteudo.trim(),
        compositores: dados.compositores?.trim() || null,
    };
    const resp = await eventsClient.put<LetraMusica>(`/LetraMusica/${id}`, payload);
    return resp.data;
}

export async function excluirLetra(id: number): Promise<void> {
    await eventsClient.delete(`/LetraMusica/${id}`);
}

export async function listarShows(): Promise<ShowEvento[]> {
    const data = await getComTimeout<ShowEvento[]>(
        eventsClient,
        "/Show",
        undefined,
        EVENTS_TIMEOUT_MS
    );
    return Array.isArray(data) ? data : [];
}

export async function listarShowsPorArtista(
    idArtista: number
): Promise<ShowEvento[]> {
    const data = await getComTimeout<ShowEvento[]>(
        eventsClient,
        `/Show/artista/${idArtista}`,
        undefined,
        EVENTS_TIMEOUT_MS
    );
    return Array.isArray(data) ? data : [];
}

export async function cadastrarShow(dados: ShowDTO): Promise<ShowEvento> {
    const payload: ShowDTO = {
        idArtista: Number(dados.idArtista),
        idUsuario: dados.idUsuario && dados.idUsuario > 0 ? Number(dados.idUsuario) : undefined,
        tituloTurne: dados.tituloTurne.trim(),
        dataHora: normalizarDataIso(dados.dataHora),
        cidade: dados.cidade.trim(),
        localEvento: dados.localEvento.trim(),
        precoIngresso:
            dados.precoIngresso !== null && dados.precoIngresso !== undefined
                ? Number(dados.precoIngresso)
                : null,
        status: dados.status?.trim() || "Ingressos Disponíveis",
    };
    const resp = await eventsClient.post<ShowEvento>("/Show", payload);
    return resp.data;
}

export async function editarShow(id: number, dados: ShowDTO): Promise<ShowEvento> {
    const payload: ShowDTO = {
        idArtista: Number(dados.idArtista),
        idUsuario: dados.idUsuario && dados.idUsuario > 0 ? Number(dados.idUsuario) : undefined,
        tituloTurne: dados.tituloTurne.trim(),
        dataHora: normalizarDataIso(dados.dataHora),
        cidade: dados.cidade.trim(),
        localEvento: dados.localEvento.trim(),
        precoIngresso:
            dados.precoIngresso !== null && dados.precoIngresso !== undefined
                ? Number(dados.precoIngresso)
                : null,
        status: dados.status?.trim() || "Ingressos Disponíveis",
    };
    const resp = await eventsClient.put<ShowEvento>(`/Show/${id}`, payload);
    return resp.data;
}

export async function excluirShow(id: number): Promise<void> {
    await eventsClient.delete(`/Show/${id}`);
}
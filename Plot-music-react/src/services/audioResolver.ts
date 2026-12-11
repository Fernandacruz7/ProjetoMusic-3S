import type { Musica } from "../types/musica";

// Mapeamento explícito por idMusica da API (útil quando o arquivo local tem maiúsculas/minúsculas específicas)
const MAPA_AUDIOS_POR_ID: Record<number, string> = {
    14: "/audios/Ro%C3%A7a%20Ro%C3%A7a%20em%20mim.mp3",
};

// Mapeamento normalizado (sem acentos e em minúsculas) -> caminho real em public/audios/
const MAPA_AUDIOS_POR_CHAVE: Record<string, string> = {
    "roca roca em mim": "/audios/Ro%C3%A7a%20Ro%C3%A7a%20em%20mim.mp3",
};

export function removerAcentos(texto: string): string {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function normalizarChaveTitulo(titulo?: string | null): string {
    if (!titulo) return "";
    return removerAcentos(titulo)
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();
}

export function slugificarTitulo(titulo?: string | null): string {
    if (!titulo) return "";
    return removerAcentos(titulo)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

async function verificarArquivoAudioLocal(caminho: string): Promise<boolean> {
    try {
        const resposta = await fetch(caminho, { method: "HEAD" });
        if (!resposta.ok) return false;
        const tipo = (resposta.headers.get("content-type") || "").toLowerCase();
        // Vite devolve text/html para rotas inexistentes (fallback SPA)
        return tipo.startsWith("audio/") || tipo === "application/octet-stream";
    } catch {
        return false;
    }
}

/**
 * Procura um arquivo .mp3 local em public/audios/ para a música informada.
 * Retorna a URL local se encontrada, ou null caso ainda não exista arquivo local.
 */
export async function resolverAudioLocal(musica: Musica): Promise<string | null> {
    const candidatos = new Set<string>();

    const mapeadoPorId = MAPA_AUDIOS_POR_ID[musica.idMusica];
    if (mapeadoPorId) {
        candidatos.add(mapeadoPorId);
    }

    const tituloLimpo = (musica.titulo || "").trim();
    const chaveNormalizada = normalizarChaveTitulo(tituloLimpo);
    if (chaveNormalizada && MAPA_AUDIOS_POR_CHAVE[chaveNormalizada]) {
        candidatos.add(MAPA_AUDIOS_POR_CHAVE[chaveNormalizada]);
    }

    // Convenção por ID (ex.: /audios/14.mp3)
    candidatos.add(`/audios/${musica.idMusica}.mp3`);

    // Convenções pelo título original, minúsculo, sem acento e slug
    if (tituloLimpo) {
        const semAcento = removerAcentos(tituloLimpo);
        const slug = slugificarTitulo(tituloLimpo);

        candidatos.add(`/audios/${encodeURIComponent(tituloLimpo)}.mp3`);
        candidatos.add(`/audios/${encodeURIComponent(tituloLimpo.toLowerCase())}.mp3`);
        if (slug) {
            candidatos.add(`/audios/${slug}.mp3`);
        }
        candidatos.add(`/audios/${encodeURIComponent(semAcento)}.mp3`);
        candidatos.add(`/audios/${encodeURIComponent(semAcento.toLowerCase())}.mp3`);
    }

    for (const caminho of candidatos) {
        if (await verificarArquivoAudioLocal(caminho)) {
            return caminho;
        }
    }

    return null;
}

export function timeOnlyParaSegundos(duracao?: string | null): number {
    if (!duracao) return 0;
    const partes = duracao.split(".")[0].split(":").map(Number);
    if (partes.length < 2 || partes.some(Number.isNaN)) return 0;
    const [horas, minutos, segundos = 0] = partes;
    return horas * 3600 + minutos * 60 + segundos;
}

export function formatarSegundos(segundos: number): string {
    if (!Number.isFinite(segundos) || segundos < 0) return "00:00";
    const total = Math.floor(segundos);
    const horas = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const segs = total % 60;

    if (horas > 0) {
        return `${horas}:${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
}

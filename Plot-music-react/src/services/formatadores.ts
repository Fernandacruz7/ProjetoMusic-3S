import axios from "axios";

/**
 * Formata TimeOnly da API C# ("HH:mm:ss" ou "HH:mm:ss.fffffff") para "mm:ss" (ou "H:mm:ss" quando >= 1h).
 */
export function formatarDuracaoTimeOnly(duracao?: string | null): string {
    if (!duracao) return "--:--";

    const partePrincipal = duracao.split(".")[0];
    const partes = partePrincipal.split(":").map((p) => Number(p));

    if (partes.length < 2 || partes.some((n) => Number.isNaN(n))) {
        return duracao;
    }

    const [horas, minutos, segundos = 0] = partes;
    const minPad = String(minutos).padStart(2, "0");
    const segPad = String(segundos).padStart(2, "0");

    if (horas > 0) {
        return `${horas}:${minPad}:${segPad}`;
    }

    return `${minPad}:${segPad}`;
}

/**
 * Converte "HH:mm:ss" vindo da API para formato amigável de edição ("mm:ss" ou "HH:mm:ss").
 */
export function duracaoParaInput(duracao?: string | null): string {
    if (!duracao) return "";
    const partePrincipal = duracao.split(".")[0];
    const partes = partePrincipal.split(":").map((p) => Number(p));
    if (partes.length < 3 || partes.some((n) => Number.isNaN(n))) return "";

    const [horas, minutos, segundos] = partes;
    if (horas > 0) {
        return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
    }
    return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
}

/**
 * Converte entrada do usuário ("mm:ss" ou "HH:mm:ss") para "HH:mm:ss" válido para System.TimeOnly no .NET.
 * Retorna null se formato for inválido ou duração for 00:00:00.
 */
export function normalizarParaTimeOnly(valor: string): string | null {
    const limpo = valor.trim();
    if (!limpo) return null;

    const partesTexto = limpo.split(":");
    if (partesTexto.length !== 2 && partesTexto.length !== 3) {
        return null;
    }

    const numeros = partesTexto.map((p) => {
        if (!/^\d+$/.test(p)) return NaN;
        return Number(p);
    });

    if (numeros.some((n) => Number.isNaN(n))) {
        return null;
    }

    let horas = 0;
    let minutos: number;
    let segundos: number;

    if (numeros.length === 2) {
        [minutos, segundos] = numeros;
    } else {
        [horas, minutos, segundos] = numeros;
    }

    if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59 || segundos < 0 || segundos > 59) {
        return null;
    }

    if (horas === 0 && minutos === 0 && segundos === 0) {
        return null;
    }

    return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
}

/**
 * Formata DateOnly da API ("YYYY-MM-DD") para "DD/MM/AAAA" sem deslocamento de fuso horário.
 */
export function formatarDataOnly(data?: string | null): string {
    if (!data) return "-";
    const base = data.substring(0, 10);
    const partes = base.split("-");
    if (partes.length !== 3) return data;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

/**
 * Extrai uma mensagem amigável de erros retornados pelo ASP.NET Core / Axios.
 */
export function extrairMensagemErro(erro: unknown, fallback: string): string {
    if (!axios.isAxiosError(erro)) {
        return fallback;
    }

    if (!erro.response) {
        return "Não foi possível conectar ao servidor da API. Verifique se o back-end está em execução.";
    }

    const { status, data } = erro.response;

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {
        const obj = data as {
            detail?: string;
            title?: string;
            message?: string;
            errors?: Record<string, string[]>;
        };

        if (obj.errors) {
            const mensagens = Object.values(obj.errors).flat();
            if (mensagens.length > 0) {
                return mensagens.join(" ");
            }
        }

        if (obj.detail) return obj.detail;
        if (obj.message) return obj.message;
        if (obj.title && status !== 400) return obj.title;
    }

    if (status === 401) return "Sessão expirada ou credenciais inválidas.";
    if (status === 403) return "Você não tem permissão para realizar esta ação.";
    if (status === 404) return "Registro não encontrado.";

    return fallback;
}

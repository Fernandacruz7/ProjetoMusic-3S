import axios, { type AxiosInstance, type AxiosRequestConfig } from "axios";

export const TIMEOUT_PADRAO_MS = 10000;

export function resolverBaseUrl(
    urlConfigurada: string | undefined,
    rotaProxyDev: string
): string {
    if (import.meta.env.DEV) {
        return rotaProxyDev;
    }
    const limpa = urlConfigurada?.trim();
    return (limpa || rotaProxyDev).replace(/\/+$/, "");
}

export function resolverUrlExibicao(
    urlConfigurada: string | undefined,
    rotaProxyDev: string
): string {
    const limpa = urlConfigurada?.trim();
    return (limpa || rotaProxyDev).replace(/\/+$/, "");
}

export async function getComTimeout<T>(
    client: AxiosInstance,
    url: string,
    config?: AxiosRequestConfig,
    timeoutMs: number = TIMEOUT_PADRAO_MS
): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
        const resp = await client.get<T>(url, {
            ...config,
            timeout: timeoutMs,
            signal: controller.signal,
        });
        return resp.data;
    } finally {
        window.clearTimeout(timer);
    }
}

export async function postComTimeout<T>(
    client: AxiosInstance,
    url: string,
    payload: unknown,
    timeoutMs: number = TIMEOUT_PADRAO_MS
): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
        const resp = await client.post<T>(url, payload, {
            timeout: timeoutMs,
            signal: controller.signal,
        });
        return resp.data;
    } finally {
        window.clearTimeout(timer);
    }
}

export function ehErroDeCancelamentoOuTimeout(erro: unknown): boolean {
    if (!axios.isAxiosError(erro)) {
        return erro instanceof DOMException && erro.name === "AbortError";
    }
    return (
        erro.code === "ECONNABORTED" ||
        erro.code === "ERR_CANCELED" ||
        erro.name === "CanceledError" ||
        erro.message.toLowerCase().includes("timeout") ||
        erro.message.toLowerCase().includes("canceled")
    );
}

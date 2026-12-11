import axios from "axios";
import { ehErroDeCancelamentoOuTimeout } from "../api/httpHelpers";

export function extrairMensagemErro(
    erro: unknown,
    padrao: string,
    nomeApi?: string,
    urlAlvo?: string
): string {
    const prefixoApi = nomeApi ? `[${nomeApi}] ` : "";
    const sufixoUrl = urlAlvo ? ` (URL: ${urlAlvo})` : "";

    if (ehErroDeCancelamentoOuTimeout(erro)) {
        return `${prefixoApi}Tempo limite excedido: o servidor não respondeu a tempo${sufixoUrl}.`;
    }

    if (axios.isAxiosError(erro)) {
        if (!erro.response || erro.code === "ERR_NETWORK") {
            return `${prefixoApi}Erro de rede (Network Error): API inacessível, túnel offline ou bloqueio de CORS${sufixoUrl}.`;
        }

        const status = erro.response.status;
        if (status === 401) {
            return `${prefixoApi}Status 401: E-mail/senha inválidos ou sessão expirada${sufixoUrl}.`;
        }

        const data = erro.response.data;
        if (typeof data === "string" && data.trim()) {
            return `${prefixoApi}${data.trim()}`;
        }
        if (data && typeof data === "object") {
            const obj = data as Record<string, unknown>;
            if (obj.errors && typeof obj.errors === "object") {
                const mensagens = Object.values(obj.errors).flat().filter(
                    (m): m is string => typeof m === "string" && m.trim().length > 0
                );
                if (mensagens.length > 0) {
                    return `${prefixoApi}${mensagens.join(" ")}`;
                }
            }
            if (typeof obj.detail === "string" && obj.detail.trim()) {
                return `${prefixoApi}${obj.detail.trim()}`;
            }
            if (typeof obj.message === "string" && obj.message.trim()) {
                return `${prefixoApi}${obj.message.trim()}`;
            }
            if (typeof obj.mensagem === "string" && obj.mensagem.trim()) {
                return `${prefixoApi}${obj.mensagem.trim()}`;
            }
            if (typeof obj.title === "string" && obj.title.trim()) {
                return `${prefixoApi}${obj.title.trim()}`;
            }
        }
        if (erro.message) {
            return `${prefixoApi}Status ${status}: ${erro.message}${sufixoUrl}`;
        }
    }

    return `${prefixoApi}${padrao}${sufixoUrl}`;
}

export function formatarMoeda(valor: number | null | undefined): string {
    if (valor === null || valor === undefined || Number.isNaN(valor)) {
        return "A confirmar";
    }
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

export function formatarHorario(dataIso: string): string {
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) return "--:--";
    return data.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatarDataCompleta(dataIso: string): string {
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) return dataIso;
    return data.toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

export function chaveDataLocal(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

export function chaveDataDeIso(dataIso: string): string {
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) {
        return dataIso.slice(0, 10);
    }
    return chaveDataLocal(data);
}

export function paraInputDateTimeLocal(dataIso: string): string {
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) return "";
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");
    const hora = String(data.getHours()).padStart(2, "0");
    const min = String(data.getMinutes()).padStart(2, "0");
    return `${ano}-${mes}-${dia}T${hora}:${min}`;
}

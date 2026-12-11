import type { UsuarioEventos } from "../types/events";

const CHAVE_TOKEN = "vybe_events_token";
const CHAVE_USUARIO = "vybe_events_usuario";
const CHAVE_ORIGEM = "vybe_events_auth_origem";
const CHAVE_EVENTS_TOKEN = "vybe_events_api_token";

export type OrigemSessao = "music" | "events" | "sso";

function notificarAtualizacaoUsuario() {
    window.dispatchEvent(new Event("usuarioAtualizado"));
}

export function normalizarPerfil(perfil?: string | null): string {
    const limpo = (perfil ?? "").trim();
    const minusculo = limpo.toLowerCase();

    if (minusculo === "admin" || minusculo === "administrador") {
        return "Admin";
    }
    if (minusculo === "colaborador") {
        return "Colaborador";
    }
    if (!limpo || minusculo === "comum" || minusculo === "usuario" || minusculo === "usuário") {
        return "Usuario";
    }
    return limpo;
}

export function salvarSessao(
    token: string,
    usuario: UsuarioEventos,
    origem: OrigemSessao = "events",
    eventsToken?: string
): void {
    const usuarioNormalizado: UsuarioEventos = {
        ...usuario,
        perfil: normalizarPerfil(usuario.perfil),
    };

    localStorage.setItem(CHAVE_TOKEN, token);
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuarioNormalizado));
    localStorage.setItem(CHAVE_ORIGEM, origem);

    if (eventsToken) {
        localStorage.setItem(CHAVE_EVENTS_TOKEN, eventsToken);
    } else if (origem === "events") {
        localStorage.setItem(CHAVE_EVENTS_TOKEN, token);
    } else {
        localStorage.removeItem(CHAVE_EVENTS_TOKEN);
    }

    notificarAtualizacaoUsuario();
}

export function obterToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
}

export function obterTokenEventsApi(): string | null {
    return localStorage.getItem(CHAVE_EVENTS_TOKEN) || obterToken();
}

export function obterOrigemSessao(): OrigemSessao | null {
    const valor = localStorage.getItem(CHAVE_ORIGEM);
    if (valor === "music" || valor === "events" || valor === "sso") {
        return valor;
    }
    return null;
}

export function limparTokenEventsApi(): void {
    localStorage.removeItem(CHAVE_EVENTS_TOKEN);
}

export function atualizarTokenEventsApi(token: string): void {
    if (token.trim()) {
        localStorage.setItem(CHAVE_EVENTS_TOKEN, token.trim());
    }
}

export function obterUsuarioLogado(): UsuarioEventos | null {
    const bruto = localStorage.getItem(CHAVE_USUARIO);
    if (!bruto) return null;

    try {
        return JSON.parse(bruto) as UsuarioEventos;
    } catch {
        return null;
    }
}

export function estaAutenticado(): boolean {
    return Boolean(obterToken() && obterUsuarioLogado());
}

export function ehAdministrador(): boolean {
    const perfil = (obterUsuarioLogado()?.perfil ?? "").trim().toLowerCase();
    return perfil === "admin" || perfil === "administrador";
}

export function encerrarSessao(): void {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    localStorage.removeItem(CHAVE_ORIGEM);
    localStorage.removeItem(CHAVE_EVENTS_TOKEN);
    notificarAtualizacaoUsuario();
}

function codificarBase64Utf8(texto: string): string {
    const bytes = new TextEncoder().encode(texto);
    let binario = "";
    bytes.forEach((b) => {
        binario += String.fromCharCode(b);
    });
    return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodificarBase64Utf8(base64Url: string): string {
    let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) {
        base64 += "=";
    }
    const binario = atob(base64);
    const bytes = Uint8Array.from(binario, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
}

export function gerarUrlComSso(destinoBase: string): string {
    const base = destinoBase.trim();
    if (!base) return "/";

    const token = obterToken();
    const usuario = obterUsuarioLogado();

    if (!token || !usuario) {
        return base;
    }

    const payload = {
        token,
        idUsuario: usuario.idUsuario,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
    };

    const sso = codificarBase64Utf8(JSON.stringify(payload));
    const semHash = base.split("#")[0];
    return `${semHash}#sso=${sso}`;
}

interface SsoPayloadBruto {
    token?: string;
    idUsuario?: number;
    nome?: string;
    email?: string;
    perfil?: string;
    usuario?: {
        idUsuario?: number;
        nome?: string;
        email?: string;
        perfil?: string;
    };
}

export function processarSsoNaUrl(): boolean {
    if (typeof window === "undefined") return false;

    const url = new URL(window.location.href);
    let atualizouSessao = false;
    let urlAlterada = false;

    // 1. Verificar payload Base64 no hash (#sso=...)
    if (url.hash && url.hash.includes("sso=")) {
        const hashSemCerquilha = url.hash.startsWith("#")
            ? url.hash.slice(1)
            : url.hash;
        const hashParams = new URLSearchParams(hashSemCerquilha);
        const ssoHash = hashParams.get("sso");

        if (ssoHash) {
            try {
                const jsonTexto = decodificarBase64Utf8(ssoHash);
                const payload = JSON.parse(jsonTexto) as SsoPayloadBruto;
                const token = payload.token?.trim();

                if (token) {
                    const dadosUsuario = payload.usuario ?? payload;
                    salvarSessao(
                        token,
                        {
                            idUsuario: Number(dadosUsuario.idUsuario ?? 0),
                            nome: (dadosUsuario.nome ?? "Usuário Vybe").trim() || "Usuário Vybe",
                            email: (dadosUsuario.email ?? "").trim(),
                            perfil: normalizarPerfil(dadosUsuario.perfil),
                        },
                        "sso"
                    );
                    atualizouSessao = true;
                }
            } catch {
                // Ignora payload SSO malformado e apenas limpa a URL
            }

            hashParams.delete("sso");
            const hashRestante = hashParams.toString();
            url.hash = hashRestante ? `#${hashRestante}` : "";
            urlAlterada = true;
        }
    }

    // 2. Verificar parâmetros de sessão na query string (?sso_token=...&sso_nome=...&sso_perfil=...)
    const ssoToken = url.searchParams.get("sso_token");
    if (ssoToken && ssoToken.trim()) {
        const idBruto =
            url.searchParams.get("sso_id") ??
            url.searchParams.get("sso_idUsuario") ??
            "0";
        const nomeBruto = url.searchParams.get("sso_nome") ?? "Usuário Vybe";
        const emailBruto = url.searchParams.get("sso_email") ?? "";
        const perfilBruto = url.searchParams.get("sso_perfil") ?? "Usuario";

        salvarSessao(
            ssoToken.trim(),
            {
                idUsuario: Number(idBruto) || 0,
                nome: nomeBruto.trim() || "Usuário Vybe",
                email: emailBruto.trim(),
                perfil: normalizarPerfil(perfilBruto),
            },
            "sso"
        );
        atualizouSessao = true;
    }

    const chavesSsoQuery = [
        "sso_token",
        "sso_nome",
        "sso_email",
        "sso_perfil",
        "sso_id",
        "sso_idUsuario",
    ];
    for (const chave of chavesSsoQuery) {
        if (url.searchParams.has(chave)) {
            url.searchParams.delete(chave);
            urlAlterada = true;
        }
    }

    if (urlAlterada) {
        const busca = url.searchParams.toString();
        const novaUrl = `${url.pathname}${busca ? `?${busca}` : ""}${url.hash}`;
        window.history.replaceState(null, "", novaUrl);
    }

    return atualizouSessao;
}

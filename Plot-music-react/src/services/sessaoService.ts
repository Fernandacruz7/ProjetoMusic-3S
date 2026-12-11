import type { RespostaLogin } from "../types/auth";
import type { UsuarioResposta } from "../types/usuario";

const CHAVE_TOKEN = "token";
const CHAVE_USUARIO = "usuario";
const CHAVE_EXPIRACAO = "expiracaoUtc";

function lerArmazenamento(chave: string): string | null {
    return localStorage.getItem(chave) ?? sessionStorage.getItem(chave);
}

function extrairExpiracaoDoJwt(token: string): string | null {
    try {
        const partes = token.split(".");
        if (partes.length < 2) return null;
        let base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
        while (base64.length % 4 !== 0) {
            base64 += "=";
        }
        const payload = JSON.parse(atob(base64)) as { exp?: number };
        if (typeof payload.exp === "number" && payload.exp > 0) {
            return new Date(payload.exp * 1000).toISOString();
        }
        return null;
    } catch {
        return null;
    }
}

export function salvarSessao(dados: RespostaLogin): void {
    const expiracao =
        dados.expiracaoUtc ||
        extrairExpiracaoDoJwt(dados.token) ||
        new Date(Date.now() + 60 * 60 * 1000).toISOString();

    localStorage.setItem(CHAVE_TOKEN, dados.token);
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(dados.usuario));
    localStorage.setItem(CHAVE_EXPIRACAO, expiracao);

    sessionStorage.setItem(CHAVE_TOKEN, dados.token);
    sessionStorage.setItem(CHAVE_USUARIO, JSON.stringify(dados.usuario));
    sessionStorage.setItem(CHAVE_EXPIRACAO, expiracao);

    window.dispatchEvent(new Event("usuarioAtualizado"));
}

export function atualizarUsuarioSessao(usuario: UsuarioResposta): void {
    const json = JSON.stringify(usuario);
    localStorage.setItem(CHAVE_USUARIO, json);
    sessionStorage.setItem(CHAVE_USUARIO, json);
    window.dispatchEvent(new Event("usuarioAtualizado"));
}

export function obterToken(): string | null {
    return lerArmazenamento(CHAVE_TOKEN);
}

export function obterUsuario(): UsuarioResposta | null {
    const raw = lerArmazenamento(CHAVE_USUARIO);
    if (!raw) return null;

    try {
        return JSON.parse(raw) as UsuarioResposta;
    } catch {
        return null;
    }
}

export function ehPerfilAdmin(perfil?: string | null): boolean {
    const normalizado = perfil?.trim().toLowerCase();
    return normalizado === "admin" || normalizado === "administrador";
}

export function ehAdministrador(): boolean {
    const usuario = obterUsuario();
    return ehPerfilAdmin(usuario?.perfil);
}

export function encerrarSessao(): void {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
    localStorage.removeItem(CHAVE_EXPIRACAO);

    sessionStorage.removeItem(CHAVE_TOKEN);
    sessionStorage.removeItem(CHAVE_USUARIO);
    sessionStorage.removeItem(CHAVE_EXPIRACAO);

    window.dispatchEvent(new Event("usuarioAtualizado"));
    window.dispatchEvent(new Event("sessaoEncerrada"));
}

export function sessaoValida(): boolean {
    const token = obterToken();
    const expiracaoUtc = lerArmazenamento(CHAVE_EXPIRACAO);

    if (!token) {
        return false;
    }

    if (!expiracaoUtc) {
        const expJwt = extrairExpiracaoDoJwt(token);
        if (!expJwt) return true;
        return new Date(expJwt).getTime() > Date.now();
    }

    const timestampExpiracao = new Date(expiracaoUtc).getTime();
    if (Number.isNaN(timestampExpiracao)) {
        return false;
    }

    return timestampExpiracao > Date.now();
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
    if (!base) return "#";

    const token = obterToken();
    const usuario = obterUsuario();

    if (!token || !usuario || !sessaoValida()) {
        return base;
    }

    const payload = {
        token,
        idUsuario: usuario.idUsuario,
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        expiracaoUtc: lerArmazenamento(CHAVE_EXPIRACAO) || undefined,
    };

    const sso = codificarBase64Utf8(JSON.stringify(payload));
    const semHash = base.split("#")[0];
    return `${semHash}#sso=${sso}`;
}

interface SsoPayloadBruto {
    token?: string;
    expiracaoUtc?: string;
    idUsuario?: number;
    nome?: string;
    email?: string;
    perfil?: string;
    dataCriacao?: string;
    usuario?: {
        idUsuario?: number;
        nome?: string;
        email?: string;
        perfil?: string;
        dataCriacao?: string;
    };
}

export function processarSsoNaUrl(): boolean {
    if (typeof window === "undefined") return false;

    const url = new URL(window.location.href);
    if (!url.hash || !url.hash.includes("sso=")) {
        return false;
    }

    const hashSemCerquilha = url.hash.startsWith("#") ? url.hash.slice(1) : url.hash;
    const hashParams = new URLSearchParams(hashSemCerquilha);
    const ssoHash = hashParams.get("sso");

    let atualizouSessao = false;

    if (ssoHash) {
        try {
            const jsonTexto = decodificarBase64Utf8(ssoHash);
            const payload = JSON.parse(jsonTexto) as SsoPayloadBruto;
            const token = payload.token?.trim();

            if (token) {
                const dadosUsuario = payload.usuario ?? payload;
                const expiracaoUtc =
                    payload.expiracaoUtc ||
                    extrairExpiracaoDoJwt(token) ||
                    new Date(Date.now() + 60 * 60 * 1000).toISOString();

                salvarSessao({
                    token,
                    expiracaoUtc,
                    usuario: {
                        idUsuario: Number(dadosUsuario.idUsuario ?? 0),
                        nome:
                            (dadosUsuario.nome ?? "Usuário Vybe").trim() ||
                            "Usuário Vybe",
                        email: (dadosUsuario.email ?? "").trim(),
                        perfil: (dadosUsuario.perfil ?? "Usuario").trim() || "Usuario",
                        dataCriacao: dadosUsuario.dataCriacao ?? "",
                    },
                });
                atualizouSessao = true;
            }
        } catch {
            // Ignora payload SSO malformado e limpa a hash
        }
    }

    hashParams.delete("sso");
    const hashRestante = hashParams.toString();
    url.hash = hashRestante ? `#${hashRestante}` : "";
    const novaUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, "", novaUrl);

    return atualizouSessao;
}

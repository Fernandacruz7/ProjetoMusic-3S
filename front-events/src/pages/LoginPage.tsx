import axios from "axios";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { EVENTS_API_CONFIGURED_URL, loginEventos } from "../api/eventsApi";
import { ehErroDeCancelamentoOuTimeout } from "../api/httpHelpers";
import { MUSIC_API_CONFIGURED_URL, loginPrincipal } from "../api/musicApi";
import LogoVybeMusic from "../components/LogoVybeMusic";
import { extrairMensagemErro } from "../services/formatadores";
import { atualizarTokenEventsApi, salvarSessao } from "../services/sessaoService";

function ehFalhaDeRedeOuIndisponibilidade(erro: unknown): boolean {
    if (ehErroDeCancelamentoOuTimeout(erro)) return true;
    if (!axios.isAxiosError(erro)) return true;
    return (
        !erro.response ||
        erro.code === "ERR_NETWORK" ||
        erro.response.status >= 500 ||
        erro.response.status === 404
    );
}

function LoginPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectParam = searchParams.get("redirect");
    const destinoSucesso =
        redirectParam && redirectParam.startsWith("/") ? redirectParam : "/shows";

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [avisoFallback, setAvisoFallback] = useState("");

    async function handleSubmit(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");
        setAvisoFallback("");
        setCarregando(true);

        const emailLimpo = email.trim();

        try {
            // 1. Tenta autenticar primeiro na API principal (PlotMusic.WebAPI) com timeout + AbortController de 4s
            const respPrincipal = await loginPrincipal(emailLimpo, senha);
            salvarSessao(respPrincipal.token, respPrincipal.usuario, "music");

            // Sincronização não-bloqueante em segundo plano com a API de Eventos
            void loginEventos(emailLimpo, senha)
                .then((respEventos) => atualizarTokenEventsApi(respEventos.token))
                .catch(() => {});

            navigate(destinoSucesso, { replace: true });
        } catch (erroPrincipal) {
            if (axios.isAxiosError(erroPrincipal) && erroPrincipal.response?.status === 401) {
                setErro("E-mail ou senha inválidos.");
                return;
            }

            const api1Indisponivel = ehFalhaDeRedeOuIndisponibilidade(erroPrincipal);

            if (api1Indisponivel) {
                setAvisoFallback(
                    "API principal Vybe Music indisponível ou lenta. Tentando autenticação na API Vybe Events..."
                );
            }

            // 2. Fallback automático para a API Vybe Events (timeout 10s)
            try {
                const respEventos = await loginEventos(emailLimpo, senha);
                salvarSessao(respEventos.token, respEventos.usuario, "events");
                navigate(destinoSucesso, { replace: true });
            } catch (erroEventos) {
                const api2Indisponivel = ehFalhaDeRedeOuIndisponibilidade(erroEventos);

                if (
                    !api1Indisponivel &&
                    !api2Indisponivel &&
                    axios.isAxiosError(erroEventos) &&
                    erroEventos.response?.status === 401
                ) {
                    setErro("E-mail ou senha inválidos.");
                } else {
                    const msgApi1 = extrairMensagemErro(
                        erroPrincipal,
                        "Falha desconhecida.",
                        "API 1 - Vybe Music",
                        MUSIC_API_CONFIGURED_URL
                    );
                    const msgApi2 = extrairMensagemErro(
                        erroEventos,
                        "Falha desconhecida.",
                        "API 2 - Vybe Events",
                        EVENTS_API_CONFIGURED_URL
                    );
                    setErro(`${msgApi1}\n${msgApi2}`);
                }
            }
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#070812] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-[#262A4D] bg-[#0F1123] p-8 shadow-2xl">
                <div className="mb-7 flex flex-col items-center text-center">
                    <LogoVybeMusic tamanho="login" />
                    <p className="mt-3 text-sm text-[#9CA3C7]">
                        Entre com sua conta Vybe Music para gerenciar shows, eventos e letras.
                    </p>
                </div>

                {avisoFallback && !erro && (
                    <div className="mb-4 rounded-xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
                        {avisoFallback}
                    </div>
                )}

                {erro && (
                    <div className="mb-5 whitespace-pre-line rounded-xl border border-rose-500/45 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
                        {erro}
                    </div>
                )}

                <form onSubmit={(e) => void handleSubmit(e)}>
                    <div className="campo-formulario">
                        <label htmlFor="login-email">E-mail</label>
                        <input
                            id="login-email"
                            type="email"
                            required
                            placeholder="seu@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="campo-formulario">
                        <label htmlFor="login-senha">Senha</label>
                        <div className="relative">
                            <input
                                id="login-senha"
                                type={mostrarSenha ? "text" : "password"}
                                required
                                placeholder="Digite sua senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                className="pr-11"
                            />
                            <button
                                type="button"
                                onClick={() => setMostrarSenha((v) => !v)}
                                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer bg-transparent text-[#9CA3C7] hover:text-white"
                                aria-label="Mostrar ou ocultar senha"
                            >
                                <i
                                    className={`fa-regular ${
                                        mostrarSenha ? "fa-eye-slash" : "fa-eye"
                                    }`}
                                ></i>
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={carregando}
                        className="botao-salvar mt-2 w-full justify-center"
                    >
                        <i
                            className={`fa-solid ${
                                carregando ? "fa-spinner fa-spin" : "fa-right-to-bracket"
                            }`}
                        ></i>
                        <span>{carregando ? "Entrando..." : "Entrar"}</span>
                    </button>
                </form>

                <div className="mt-6 border-t border-[#262A4D] pt-4 text-center">
                    <Link
                        to="/shows"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3C7] transition hover:text-white"
                    >
                        <i className="fa-solid fa-arrow-left"></i>
                        <span>Voltar para Shows &amp; Eventos</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;

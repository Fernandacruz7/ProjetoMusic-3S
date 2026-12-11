import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { listarAlbuns } from "../../api/albuns";
import { listarArtistas } from "../../api/artistas";
import { fazerLogin } from "../../api/autenticacao";
import { listarPerfis } from "../../api/perfis";
import { cadastrarUsuario } from "../../api/usuarios";
import LogoPlotMusic from "../../components/LogoPlotMusic";
import { extrairMensagemErro } from "../../services/formatadores";
import { salvarSessao, sessaoValida } from "../../services/sessaoService";
import { notificarSucesso } from "../../services/toastService";
import "./Login.css";

interface TileMosaico {
    id: string;
    imagemUrl?: string;
    titulo: string;
    icone: string;
    gradiente: string;
}

const CAPAS_ESTILIZADAS: Omit<TileMosaico, "id">[] = [
    { titulo: "Synth Nights", icone: "fa-solid fa-compact-disc", gradiente: "linear-gradient(135deg, #4c1d95, #8b5cf6)" },
    { titulo: "Deep Bass", icone: "fa-solid fa-headphones", gradiente: "linear-gradient(135deg, #065f46, #10b981)" },
    { titulo: "Neon Pulse", icone: "fa-solid fa-wave-square", gradiente: "linear-gradient(135deg, #831843, #ec4899)" },
    { titulo: "Midnight Vinyl", icone: "fa-solid fa-record-vinyl", gradiente: "linear-gradient(135deg, #1e1b4b, #6366f1)" },
    { titulo: "Acoustic Soul", icone: "fa-solid fa-guitar", gradiente: "linear-gradient(135deg, #312e81, #a855f7)" },
    { titulo: "Live Session", icone: "fa-solid fa-microphone-lines", gradiente: "linear-gradient(135deg, #0f172a, #0ea5e9)" },
    { titulo: "Studio Master", icone: "fa-solid fa-sliders", gradiente: "linear-gradient(135deg, #581c87, #ec4899)" },
    { titulo: "Electric Echo", icone: "fa-solid fa-music", gradiente: "linear-gradient(135deg, #134e4a, #10b981)" },
];

function Login() {
    const navigate = useNavigate();

    const [modoCadastro, setModoCadastro] = useState(false);

    // Login
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");

    // Cadastro
    const [nomeCadastro, setNomeCadastro] = useState("");
    const [emailCadastro, setEmailCadastro] = useState("");
    const [senhaCadastro, setSenhaCadastro] = useState("");
    const [idPerfilCadastro, setIdPerfilCadastro] = useState<number>(0);

    // Capas reais da API para o mosaico de fundo
    const [capasReais, setCapasReais] = useState<{ url: string; titulo: string }[]>([]);

    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        async function carregarDadosIniciais() {
            const [resPerfis, resAlbuns, resArtistas] = await Promise.allSettled([
                listarPerfis(),
                listarAlbuns(1, 24),
                listarArtistas(1, 24),
            ]);

            if (resPerfis.status === "fulfilled") {
                const lista = resPerfis.value;
                const perfilPadrao = lista.find((p) => {
                    const nome = p.nome.trim().toLowerCase();
                    return nome === "usuario" || nome === "usuário" || nome === "comum";
                });
                if (perfilPadrao) {
                    setIdPerfilCadastro(perfilPadrao.idPerfil);
                } else {
                    const naoAdmin = lista.find((p) => {
                        const nome = p.nome.trim().toLowerCase();
                        return nome !== "admin" && nome !== "administrador";
                    });
                    if (naoAdmin) {
                        setIdPerfilCadastro(naoAdmin.idPerfil);
                    } else if (lista.length > 0) {
                        setIdPerfilCadastro(lista[0].idPerfil);
                    }
                }
            }

            const imagensColetadas: { url: string; titulo: string }[] = [];

            if (resAlbuns.status === "fulfilled") {
                resAlbuns.value.items.forEach((album) => {
                    if (album.imagemURL) {
                        imagensColetadas.push({
                            url: album.imagemURL,
                            titulo: album.titulo || "Álbum",
                        });
                    }
                });
            }

            if (resArtistas.status === "fulfilled") {
                resArtistas.value.items.forEach((artista) => {
                    if (artista.imagemURL) {
                        imagensColetadas.push({
                            url: artista.imagemURL,
                            titulo: artista.nome,
                        });
                    }
                });
            }

            setCapasReais(imagensColetadas);
        }

        carregarDadosIniciais();
    }, []);

    const tilesMosaico = useMemo<TileMosaico[]>(() => {
        const totalTiles = 24;
        const resultado: TileMosaico[] = [];

        for (let i = 0; i < totalTiles; i++) {
            const base = CAPAS_ESTILIZADAS[i % CAPAS_ESTILIZADAS.length];
            const capaReal =
                capasReais.length > 0 && i % 2 === 0
                    ? capasReais[(i / 2) % capasReais.length]
                    : capasReais.length > 3
                      ? capasReais[i % capasReais.length]
                      : undefined;

            resultado.push({
                id: `tile-${i}`,
                imagemUrl: capaReal?.url,
                titulo: capaReal?.titulo || base.titulo,
                icone: base.icone,
                gradiente: base.gradiente,
            });
        }

        return resultado;
    }, [capasReais]);

    if (sessaoValida()) {
        return <Navigate to="/home" replace />;
    }

    async function gerenciarLogin(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");
        setCarregando(true);

        try {
            const resposta = await fazerLogin({ email, senha });
            salvarSessao(resposta);
            notificarSucesso(`Bem-vindo(a), ${resposta.usuario.nome}!`);
            navigate("/home", { replace: true });
        } catch (err) {
            const msg = extrairMensagemErro(err, "E-mail ou senha inválidos.");
            setErro(
                msg === "Sessão expirada ou credenciais inválidas."
                    ? "E-mail ou senha inválidos."
                    : msg
            );
        } finally {
            setCarregando(false);
        }
    }

    async function gerenciarCadastro(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (senhaCadastro.length < 8) {
            setErro("A senha deve conter no mínimo 8 caracteres.");
            return;
        }

        setCarregando(true);

        try {
            await cadastrarUsuario({
                nome: nomeCadastro.trim(),
                email: emailCadastro.trim(),
                senha: senhaCadastro,
                idPerfil: idPerfilCadastro || undefined,
            });

            notificarSucesso("Conta criada com sucesso! Faça login para continuar.");
            setEmail(emailCadastro.trim());
            setSenha("");
            setNomeCadastro("");
            setEmailCadastro("");
            setSenhaCadastro("");
            setModoCadastro(false);
        } catch (err) {
            setErro(extrairMensagemErro(err, "Não foi possível realizar o cadastro."));
        } finally {
            setCarregando(false);
        }
    }

    function alternarModo() {
        setErro("");
        setModoCadastro((atual) => !atual);
    }

    return (
        <main className="area-login">
            {/* Mosaico dinâmico de capas de álbuns ao fundo */}
            <div className="mosaico-fundo" aria-hidden="true">
                <div className="mosaico-grid">
                    {tilesMosaico.map((tile) => (
                        <div
                            key={tile.id}
                            className="mosaico-tile"
                            style={{ background: tile.gradiente }}
                        >
                            {tile.imagemUrl ? (
                                <img
                                    src={tile.imagemUrl}
                                    alt={tile.titulo}
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                    }}
                                />
                            ) : (
                                <div className="mosaico-placeholder">
                                    <i className={tile.icone}></i>
                                    <span>{tile.titulo}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                <div className="mosaico-overlay"></div>
            </div>

            <section className="conteudo-login">
                <div className="login-cabecalho-marca">
                    <LogoPlotMusic tamanho="login" />
                </div>

                <p className="descricao">
                    {modoCadastro
                        ? "Crie sua conta e organize artistas, álbuns, gêneros e faixas no seu catálogo de streaming."
                        : "Sua plataforma de catálogo musical. Explore artistas, álbuns e playlists com estilo."}
                </p>

                {!modoCadastro ? (
                    <form onSubmit={gerenciarLogin}>
                        <div className="campo">
                            <i className="fa-solid fa-envelope"></i>
                            <input
                                type="email"
                                name="email"
                                placeholder="exemplo@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="campo">
                            <i className="fa-solid fa-lock"></i>
                            <input
                                type="password"
                                name="senha"
                                placeholder="Digite sua senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                required
                            />
                        </div>

                        {erro && <p className="erro-login">{erro}</p>}

                        <button
                            type="submit"
                            className="botao-entrar"
                            disabled={carregando}
                        >
                            {carregando ? "Entrando..." : "Entrar no Vybe Music"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={gerenciarCadastro}>
                        <div className="campo">
                            <i className="fa-solid fa-user"></i>
                            <input
                                type="text"
                                name="nome"
                                placeholder="Seu nome completo"
                                value={nomeCadastro}
                                onChange={(e) => setNomeCadastro(e.target.value)}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="campo">
                            <i className="fa-solid fa-envelope"></i>
                            <input
                                type="email"
                                name="emailCadastro"
                                placeholder="exemplo@email.com"
                                value={emailCadastro}
                                onChange={(e) => setEmailCadastro(e.target.value)}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="campo">
                            <i className="fa-solid fa-lock"></i>
                            <input
                                type="password"
                                name="senhaCadastro"
                                placeholder="Senha (mínimo 8 caracteres)"
                                value={senhaCadastro}
                                onChange={(e) => setSenhaCadastro(e.target.value)}
                                minLength={8}
                                required
                            />
                        </div>

                        {erro && <p className="erro-login">{erro}</p>}

                        <button
                            type="submit"
                            className="botao-entrar"
                            disabled={carregando}
                        >
                            {carregando ? "Cadastrando..." : "Criar minha conta"}
                        </button>
                    </form>
                )}

                <p className="mensagem-cadastro">
                    {modoCadastro ? "Já possui uma conta? " : "Ainda não tem uma conta? "}
                    <button
                        type="button"
                        className="link-alternar-login"
                        onClick={alternarModo}
                    >
                        {modoCadastro ? "Fazer login" : "Cadastre-se"}
                    </button>
                </p>
            </section>
        </main>
    );
}

export default Login;

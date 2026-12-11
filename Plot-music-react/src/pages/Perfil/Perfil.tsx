import { useCallback, useEffect, useState, type FormEvent } from "react";
import avatar from "../../assets/avatar.png";
import { listarPerfis } from "../../api/perfis";
import { buscarUsuarioPorId, editarUsuario } from "../../api/usuarios";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { extrairMensagemErro, formatarDataOnly } from "../../services/formatadores";
import {
    atualizarUsuarioSessao,
    obterUsuario,
} from "../../services/sessaoService";
import { notificarErro, notificarSucesso } from "../../services/toastService";
import type { Perfil as PerfilModel } from "../../types/perfil";
import "./Perfil.css";

function Perfil() {
    const [usuarioLogado] = useState(obterUsuario);

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [perfilNome, setPerfilNome] = useState("");
    const [dataCriacao, setDataCriacao] = useState("");
    const [idPerfil, setIdPerfil] = useState<number>(0);
    const [perfis, setPerfis] = useState<PerfilModel[]>([]);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const carregarDados = useCallback(async () => {
        if (!usuarioLogado) {
            setCarregando(false);
            return;
        }

        setCarregando(true);
        try {
            const [usuario, listaPerfis] = await Promise.all([
                buscarUsuarioPorId(usuarioLogado.idUsuario),
                listarPerfis(),
            ]);

            setPerfis(listaPerfis);
            setNome(usuario.nome);
            setEmail(usuario.email);
            setPerfilNome(usuario.perfil);
            setDataCriacao(usuario.dataCriacao);
            setSenha("");

            const perfilAtual = listaPerfis.find(
                (p) => p.nome.trim().toLowerCase() === usuario.perfil.trim().toLowerCase()
            );
            if (perfilAtual) {
                setIdPerfil(perfilAtual.idPerfil);
            } else if (listaPerfis.length > 0) {
                setIdPerfil(listaPerfis[0].idPerfil);
            }
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível carregar o perfil."));
        } finally {
            setCarregando(false);
        }
    }, [usuarioLogado]);

    useEffect(() => {
        async function iniciar() {
            await carregarDados();
        }
        void iniciar();
    }, [carregarDados]);

    async function salvarPerfil(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!usuarioLogado || salvando) return;

        if (senha && senha.length < 8) {
            notificarErro("A nova senha deve ter no mínimo 8 caracteres.");
            return;
        }

        const perfilSelecionadoId =
            idPerfil ||
            perfis.find((p) => p.nome.trim().toLowerCase() === perfilNome.trim().toLowerCase())
                ?.idPerfil;

        if (!perfilSelecionadoId) {
            notificarErro("Não foi possível identificar o perfil do usuário.");
            return;
        }

        try {
            setSalvando(true);
            await editarUsuario(usuarioLogado.idUsuario, {
                nome: nome.trim(),
                email: email.trim(),
                senha: senha.trim() ? senha : null,
                idPerfil: perfilSelecionadoId,
            });

            const atualizado = await buscarUsuarioPorId(usuarioLogado.idUsuario);
            setNome(atualizado.nome);
            setEmail(atualizado.email);
            setPerfilNome(atualizado.perfil);
            setDataCriacao(atualizado.dataCriacao);
            setSenha("");

            atualizarUsuarioSessao(atualizado);
            notificarSucesso("Perfil atualizado com sucesso!");
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível atualizar o perfil."));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Meu Perfil</h1>
                        <p>Visualize e edite suas informações pessoais.</p>
                    </div>

                    <MenuUsuario />
                </header>

                {carregando ? (
                    <p className="mensagem-vazia">Carregando perfil...</p>
                ) : (
                    <section className="conteudo-perfil">
                        <section className="resumo-perfil">
                            <h2>Resumo da Conta</h2>

                            <div className="avatar-perfil">
                                <img src={avatar} alt="Avatar do usuário" />
                            </div>

                            <h3>{nome}</h3>
                            <span className="badge-perfil">{perfilNome || "Usuário"}</span>
                            <p className="data-criacao">
                                Membro desde {formatarDataOnly(dataCriacao)}
                            </p>
                        </section>

                        <section className="dados-pessoais">
                            <h2>Dados pessoais</h2>

                            <form className="formulario-perfil" onSubmit={salvarPerfil}>
                                <div className="campo-formulario">
                                    <label htmlFor="nome-perfil">Nome</label>
                                    <input
                                        type="text"
                                        id="nome-perfil"
                                        placeholder="Digite seu nome completo"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="email-perfil">E-mail</label>
                                    <input
                                        type="email"
                                        id="email-perfil"
                                        placeholder="Digite seu e-mail"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="senha-perfil">Nova Senha</label>
                                    <input
                                        type="password"
                                        id="senha-perfil"
                                        placeholder="Deixe em branco para manter a senha atual"
                                        value={senha}
                                        onChange={(e) => setSenha(e.target.value)}
                                        minLength={8}
                                    />
                                </div>

                                <div className="botoes-formulario">
                                    <button
                                        type="button"
                                        className="botao-limpar"
                                        onClick={carregarDados}
                                    >
                                        Restaurar
                                    </button>

                                    <button
                                        type="submit"
                                        className="botao-salvar"
                                        disabled={salvando}
                                    >
                                        <i className="fa-solid fa-floppy-disk"></i>
                                        {salvando ? "Salvando..." : "Salvar Informações"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </section>
                )}
            </main>
        </div>
    );
}

export default Perfil;

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
    cadastrarPerfil,
    editarPerfil,
    excluirPerfil,
    listarPerfis,
} from "../../api/perfis";
import {
    cadastrarUsuario,
    editarUsuario,
    excluirUsuario,
    listarUsuarios,
} from "../../api/usuarios";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { extrairMensagemErro, formatarDataOnly } from "../../services/formatadores";
import { obterUsuario } from "../../services/sessaoService";
import { notificarErro, notificarSucesso } from "../../services/toastService";
import type { Perfil } from "../../types/perfil";
import type { UsuarioResposta } from "../../types/usuario";
import "./Usuarios.css";

function Usuarios() {
    const usuarioLogado = obterUsuario();

    const [abaAtiva, setAbaAtiva] = useState<"usuarios" | "perfis">("usuarios");

    // Estado Usuários
    const [usuarios, setUsuarios] = useState<UsuarioResposta[]>([]);
    const [perfis, setPerfis] = useState<Perfil[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [salvandoUsuario, setSalvandoUsuario] = useState(false);

    const [busca, setBusca] = useState("");
    const [filtroPerfil, setFiltroPerfil] = useState("");

    const [idUsuarioEdicao, setIdUsuarioEdicao] = useState<number | null>(null);
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [idPerfil, setIdPerfil] = useState<string>("");

    // Estado Perfis
    const [idPerfilEdicao, setIdPerfilEdicao] = useState<number | null>(null);
    const [nomePerfil, setNomePerfil] = useState("");
    const [salvandoPerfil, setSalvandoPerfil] = useState(false);

    const carregarTudo = useCallback(async () => {
        setCarregando(true);
        try {
            const [listaUsuarios, listaPerfis] = await Promise.all([
                listarUsuarios(),
                listarPerfis(),
            ]);
            setUsuarios(listaUsuarios);
            setPerfis(listaPerfis);
        } catch (erro) {
            notificarErro(
                extrairMensagemErro(erro, "Não foi possível carregar usuários e perfis.")
            );
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        async function iniciar() {
            await carregarTudo();
        }
        void iniciar();
    }, [carregarTudo]);

    function limparFormularioUsuario() {
        setIdUsuarioEdicao(null);
        setNome("");
        setEmail("");
        setSenha("");
        setIdPerfil("");
    }

    function selecionarUsuario(usuario: UsuarioResposta) {
        setIdUsuarioEdicao(usuario.idUsuario);
        setNome(usuario.nome);
        setEmail(usuario.email);
        setSenha("");

        const perfilEncontrado = perfis.find(
            (p) => p.nome.trim().toLowerCase() === usuario.perfil.trim().toLowerCase()
        );
        setIdPerfil(perfilEncontrado ? String(perfilEncontrado.idPerfil) : "");

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarUsuario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvandoUsuario) return;

        if (!idPerfil) {
            notificarErro("Selecione um perfil para o usuário.");
            return;
        }

        if (idUsuarioEdicao === null && senha.length < 8) {
            notificarErro("A senha deve possuir no mínimo 8 caracteres.");
            return;
        }

        if (idUsuarioEdicao !== null && senha && senha.length < 8) {
            notificarErro("A nova senha deve possuir no mínimo 8 caracteres.");
            return;
        }

        try {
            setSalvandoUsuario(true);
            if (idUsuarioEdicao === null) {
                await cadastrarUsuario({
                    nome: nome.trim(),
                    email: email.trim(),
                    senha,
                    idPerfil: Number(idPerfil),
                });
                notificarSucesso("Usuário cadastrado com sucesso!");
            } else {
                await editarUsuario(idUsuarioEdicao, {
                    nome: nome.trim(),
                    email: email.trim(),
                    senha: senha.trim() ? senha : null,
                    idPerfil: Number(idPerfil),
                });
                notificarSucesso("Usuário atualizado com sucesso!");
            }

            limparFormularioUsuario();
            await carregarTudo();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível salvar o usuário."));
        } finally {
            setSalvandoUsuario(false);
        }
    }

    async function removerUsuario(usuario: UsuarioResposta) {
        if (usuarioLogado?.idUsuario === usuario.idUsuario) {
            notificarErro("Você não pode excluir a própria conta por esta tela.");
            return;
        }

        const confirmar = window.confirm(
            `Deseja realmente excluir o usuário "${usuario.nome}"?`
        );
        if (!confirmar) return;

        try {
            await excluirUsuario(usuario.idUsuario);
            if (idUsuarioEdicao === usuario.idUsuario) {
                limparFormularioUsuario();
            }
            notificarSucesso("Usuário excluído com sucesso!");
            await carregarTudo();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível excluir o usuário."));
        }
    }

    function limparFormularioPerfil() {
        setIdPerfilEdicao(null);
        setNomePerfil("");
    }

    function selecionarPerfil(perfil: Perfil) {
        setIdPerfilEdicao(perfil.idPerfil);
        setNomePerfil(perfil.nome);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarPerfil(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvandoPerfil) return;

        try {
            setSalvandoPerfil(true);
            if (idPerfilEdicao === null) {
                await cadastrarPerfil({ nome: nomePerfil.trim() });
                notificarSucesso("Perfil cadastrado com sucesso!");
            } else {
                await editarPerfil(idPerfilEdicao, { nome: nomePerfil.trim() });
                notificarSucesso("Perfil atualizado com sucesso!");
            }

            limparFormularioPerfil();
            await carregarTudo();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível salvar o perfil."));
        } finally {
            setSalvandoPerfil(false);
        }
    }

    async function removerPerfil(perfil: Perfil) {
        const confirmar = window.confirm(
            `Deseja realmente excluir o perfil "${perfil.nome}"?`
        );
        if (!confirmar) return;

        try {
            await excluirPerfil(perfil.idPerfil);
            if (idPerfilEdicao === perfil.idPerfil) {
                limparFormularioPerfil();
            }
            notificarSucesso("Perfil excluído com sucesso!");
            await carregarTudo();
        } catch (erro) {
            notificarErro(
                extrairMensagemErro(
                    erro,
                    "Não foi possível excluir o perfil. Verifique se há usuários vinculados."
                )
            );
        }
    }

    const usuariosFiltrados = usuarios.filter((usuario) => {
        const termo = busca.trim().toLowerCase();
        const bateBusca =
            !termo ||
            usuario.nome.toLowerCase().includes(termo) ||
            usuario.email.toLowerCase().includes(termo);

        const batePerfil =
            !filtroPerfil ||
            usuario.perfil.trim().toLowerCase() === filtroPerfil.trim().toLowerCase();

        return bateBusca && batePerfil;
    });

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal pagina-usuarios">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Usuários & Perfis</h1>
                        <p>Administre contas de acesso e perfis de permissão.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <div className="abas-admin">
                    <button
                        type="button"
                        className={abaAtiva === "usuarios" ? "ativo" : ""}
                        onClick={() => setAbaAtiva("usuarios")}
                    >
                        <i className="fa-solid fa-users"></i> Usuários ({usuarios.length})
                    </button>
                    <button
                        type="button"
                        className={abaAtiva === "perfis" ? "ativo" : ""}
                        onClick={() => setAbaAtiva("perfis")}
                    >
                        <i className="fa-solid fa-id-badge"></i> Perfis ({perfis.length})
                    </button>
                </div>

                {abaAtiva === "usuarios" ? (
                    <>
                        <section className="secao-card">
                            <h2>
                                {idUsuarioEdicao === null ? "Cadastrar Usuário" : "Editar Usuário"}
                            </h2>

                            <form className="formulario-grid" onSubmit={salvarUsuario}>
                                <div className="coluna-formulario">
                                    <div className="campo-formulario">
                                        <label htmlFor="nome-usuario">Nome</label>
                                        <input
                                            type="text"
                                            id="nome-usuario"
                                            placeholder="Digite o nome completo"
                                            value={nome}
                                            onChange={(e) => setNome(e.target.value)}
                                            maxLength={100}
                                            required
                                        />
                                    </div>

                                    <div className="campo-formulario">
                                        <label htmlFor="email-usuario">E-mail</label>
                                        <input
                                            type="email"
                                            id="email-usuario"
                                            placeholder="Digite o e-mail"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            maxLength={100}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="coluna-formulario">
                                    <div className="campo-formulario">
                                        <label htmlFor="perfil-usuario">Perfil</label>
                                        <select
                                            id="perfil-usuario"
                                            value={idPerfil}
                                            onChange={(e) => setIdPerfil(e.target.value)}
                                            required
                                        >
                                            <option value="">Selecione um perfil</option>
                                            {perfis.map((perfil) => (
                                                <option
                                                    key={perfil.idPerfil}
                                                    value={perfil.idPerfil}
                                                >
                                                    {perfil.nome}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="campo-formulario">
                                        <label htmlFor="senha-usuario">Senha</label>
                                        <input
                                            type="password"
                                            id="senha-usuario"
                                            placeholder={
                                                idUsuarioEdicao === null
                                                    ? "Mínimo 8 caracteres"
                                                    : "Deixe em branco para manter a senha"
                                            }
                                            value={senha}
                                            onChange={(e) => setSenha(e.target.value)}
                                            required={idUsuarioEdicao === null}
                                            minLength={8}
                                        />
                                    </div>

                                    <div className="botoes-formulario">
                                        <button
                                            type="button"
                                            className="botao-limpar"
                                            onClick={limparFormularioUsuario}
                                        >
                                            Limpar
                                        </button>

                                        <button
                                            type="submit"
                                            className="botao-salvar"
                                            disabled={salvandoUsuario}
                                        >
                                            <i className="fa-solid fa-floppy-disk"></i>
                                            {salvandoUsuario ? "Salvando..." : "Salvar Usuário"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </section>

                        <section className="secao-card">
                            <h2>Usuários Cadastrados</h2>

                            <div className="filtros-barra">
                                <div className="pesquisa-tabela">
                                    <i className="fa-solid fa-magnifying-glass"></i>
                                    <input
                                        type="search"
                                        placeholder="Buscar por nome ou e-mail..."
                                        value={busca}
                                        onChange={(e) => setBusca(e.target.value)}
                                    />
                                </div>

                                <div className="filtro-select">
                                    <label htmlFor="filtro-perfil-usuario">Perfil</label>
                                    <select
                                        id="filtro-perfil-usuario"
                                        value={filtroPerfil}
                                        onChange={(e) => setFiltroPerfil(e.target.value)}
                                    >
                                        <option value="">Todos</option>
                                        {perfis.map((perfil) => (
                                            <option key={perfil.idPerfil} value={perfil.nome}>
                                                {perfil.nome}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {carregando ? (
                                <p className="mensagem-vazia">Carregando usuários...</p>
                            ) : usuariosFiltrados.length === 0 ? (
                                <p className="mensagem-vazia">Nenhum usuário encontrado.</p>
                            ) : (
                                <div className="tabela-padrao">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Nome</th>
                                                <th>E-mail</th>
                                                <th>Perfil</th>
                                                <th>Data de Criação</th>
                                                <th>Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {usuariosFiltrados.map((usuario) => (
                                                <tr key={usuario.idUsuario}>
                                                    <td>{usuario.nome}</td>
                                                    <td>{usuario.email}</td>
                                                    <td>
                                                        <span className="badge-perfil">
                                                            {usuario.perfil}
                                                        </span>
                                                    </td>
                                                    <td>{formatarDataOnly(usuario.dataCriacao)}</td>
                                                    <td className="acoes">
                                                        <button
                                                            type="button"
                                                            className="botao-acao"
                                                            title="Editar"
                                                            onClick={() =>
                                                                selecionarUsuario(usuario)
                                                            }
                                                        >
                                                            <i className="fa-regular fa-pen-to-square"></i>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="botao-acao"
                                                            title="Excluir"
                                                            onClick={() =>
                                                                removerUsuario(usuario)
                                                            }
                                                        >
                                                            <i className="fa-regular fa-trash-can"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                ) : (
                    <>
                        <section className="secao-card">
                            <h2>
                                {idPerfilEdicao === null ? "Cadastrar Perfil" : "Editar Perfil"}
                            </h2>

                            <form className="formulario-grid" onSubmit={salvarPerfil}>
                                <div className="coluna-formulario">
                                    <div className="campo-formulario">
                                        <label htmlFor="nome-perfil-admin">Nome do Perfil</label>
                                        <input
                                            type="text"
                                            id="nome-perfil-admin"
                                            placeholder="Ex.: Administrador ou Comum"
                                            value={nomePerfil}
                                            onChange={(e) => setNomePerfil(e.target.value)}
                                            maxLength={100}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="coluna-formulario alinhamento-botoes-perfil">
                                    <div className="botoes-formulario">
                                        <button
                                            type="button"
                                            className="botao-limpar"
                                            onClick={limparFormularioPerfil}
                                        >
                                            Limpar
                                        </button>

                                        <button
                                            type="submit"
                                            className="botao-salvar"
                                            disabled={salvandoPerfil}
                                        >
                                            <i className="fa-solid fa-floppy-disk"></i>
                                            {salvandoPerfil ? "Salvando..." : "Salvar Perfil"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </section>

                        <section className="secao-card">
                            <h2>Perfis Cadastrados</h2>

                            {carregando ? (
                                <p className="mensagem-vazia">Carregando perfis...</p>
                            ) : perfis.length === 0 ? (
                                <p className="mensagem-vazia">Nenhum perfil encontrado.</p>
                            ) : (
                                <div className="tabela-padrao">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Nome</th>
                                                <th>Ações</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {perfis.map((perfil) => (
                                                <tr key={perfil.idPerfil}>
                                                    <td>#{perfil.idPerfil}</td>
                                                    <td>{perfil.nome}</td>
                                                    <td className="acoes">
                                                        <button
                                                            type="button"
                                                            className="botao-acao"
                                                            title="Editar"
                                                            onClick={() => selecionarPerfil(perfil)}
                                                        >
                                                            <i className="fa-regular fa-pen-to-square"></i>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="botao-acao"
                                                            title="Excluir"
                                                            onClick={() => removerPerfil(perfil)}
                                                        >
                                                            <i className="fa-regular fa-trash-can"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Usuarios;

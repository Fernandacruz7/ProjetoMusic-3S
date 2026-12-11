import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
    cadastrarGenero,
    editarGenero,
    excluirGenero,
    listarGeneros,
} from "../../api/generos";
import MenuLateral from "../../components/MenuLateral";
import MenuUsuario from "../../components/MenuUsuario";
import { extrairMensagemErro } from "../../services/formatadores";
import { notificarErro, notificarSucesso } from "../../services/toastService";
import type { Genero } from "../../types/genero";
import "./Generos.css";

function Generos() {
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [busca, setBusca] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");

    const carregarGeneros = useCallback(async () => {
        setCarregando(true);
        try {
            const lista = await listarGeneros();
            setGeneros(lista);
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível carregar os gêneros."));
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        async function iniciar() {
            await carregarGeneros();
        }
        void iniciar();
    }, [carregarGeneros]);

    function limparFormulario() {
        setIdEdicao(null);
        setNome("");
        setDescricao("");
    }

    function selecionarGenero(genero: Genero) {
        setIdEdicao(genero.idGenero);
        setNome(genero.nome || "");
        setDescricao(genero.descricao || "");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarGenero(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (salvando) return;

        const payload = {
            nome: nome.trim(),
            descricao: descricao.trim() || null,
        };

        try {
            setSalvando(true);
            if (idEdicao === null) {
                await cadastrarGenero(payload);
                notificarSucesso("Gênero cadastrado com sucesso!");
            } else {
                await editarGenero(idEdicao, payload);
                notificarSucesso("Gênero atualizado com sucesso!");
            }

            limparFormulario();
            await carregarGeneros();
        } catch (erro) {
            notificarErro(extrairMensagemErro(erro, "Não foi possível salvar o gênero."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerGenero(genero: Genero) {
        const confirmar = window.confirm(
            `Deseja realmente excluir o gênero "${genero.nome || "Sem nome"}"?`
        );
        if (!confirmar) return;

        try {
            await excluirGenero(genero.idGenero);
            if (idEdicao === genero.idGenero) {
                limparFormulario();
            }
            notificarSucesso("Gênero excluído com sucesso!");
            await carregarGeneros();
        } catch (erro) {
            notificarErro(
                extrairMensagemErro(
                    erro,
                    "Não foi possível excluir o gênero. Verifique se há músicas vinculadas."
                )
            );
        }
    }

    const generosFiltrados = generos.filter((genero) => {
        const termo = busca.trim().toLowerCase();
        if (!termo) return true;
        return (
            (genero.nome || "").toLowerCase().includes(termo) ||
            (genero.descricao || "").toLowerCase().includes(termo)
        );
    });

    return (
        <div className="layout-principal">
            <MenuLateral />

            <main className="conteudo-principal pagina-generos">
                <header className="cabecalho">
                    <div className="titulo-pagina">
                        <h1>Gêneros Musicais</h1>
                        <p>Cadastre e mantenha os estilos musicais do catálogo.</p>
                    </div>

                    <MenuUsuario />
                </header>

                <section className="secao-card">
                    <h2>{idEdicao === null ? "Cadastrar Gênero" : "Editar Gênero"}</h2>

                    <form className="formulario-grid" onSubmit={salvarGenero}>
                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="nome-genero">Nome do Gênero</label>
                                <input
                                    type="text"
                                    id="nome-genero"
                                    placeholder="Ex.: MPB"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    maxLength={100}
                                    required
                                />
                            </div>
                        </div>

                        <div className="coluna-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="descricao-genero">Descrição</label>
                                <textarea
                                    id="descricao-genero"
                                    placeholder="Descreva as características do gênero musical"
                                    value={descricao}
                                    onChange={(e) => setDescricao(e.target.value)}
                                />
                            </div>

                            <div className="botoes-formulario">
                                <button
                                    type="button"
                                    className="botao-limpar"
                                    onClick={limparFormulario}
                                >
                                    Limpar
                                </button>

                                <button
                                    type="submit"
                                    className="botao-salvar"
                                    disabled={salvando}
                                >
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : "Salvar Gênero"}
                                </button>
                            </div>
                        </div>
                    </form>
                </section>

                <section className="secao-card">
                    <h2>Gêneros Cadastrados</h2>

                    <div className="filtros-barra">
                        <div className="pesquisa-tabela">
                            <i className="fa-solid fa-magnifying-glass"></i>
                            <input
                                type="search"
                                placeholder="Buscar por nome ou descrição..."
                                value={busca}
                                onChange={(e) => setBusca(e.target.value)}
                            />
                        </div>
                    </div>

                    {carregando ? (
                        <p className="mensagem-vazia">Carregando gêneros...</p>
                    ) : generosFiltrados.length === 0 ? (
                        <p className="mensagem-vazia">Nenhum gênero encontrado.</p>
                    ) : (
                        <div className="tabela-padrao">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nome</th>
                                        <th>Descrição</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {generosFiltrados.map((genero) => (
                                        <tr key={genero.idGenero}>
                                            <td>{genero.nome || "Sem nome"}</td>
                                            <td className="coluna-descricao">
                                                {genero.descricao || "-"}
                                            </td>
                                            <td className="acoes">
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Editar"
                                                    onClick={() => selecionarGenero(genero)}
                                                >
                                                    <i className="fa-regular fa-pen-to-square"></i>
                                                </button>
                                                <button
                                                    type="button"
                                                    className="botao-acao"
                                                    title="Excluir"
                                                    onClick={() => removerGenero(genero)}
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
            </main>
        </div>
    );
}

export default Generos;

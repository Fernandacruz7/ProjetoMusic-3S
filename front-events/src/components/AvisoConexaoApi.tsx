import { useState } from "react";

interface AvisoConexaoApiProps {
    titulo: string;
    mensagem: string;
    urlTeste: string;
    tipo?: "aviso" | "erro";
    aoTestar: () => Promise<void> | void;
    dicaExtra?: string;
}

function AvisoConexaoApi({
    titulo,
    mensagem,
    urlTeste,
    tipo = "aviso",
    aoTestar,
    dicaExtra,
}: AvisoConexaoApiProps) {
    const [testando, setTestando] = useState(false);

    async function lidarComTeste() {
        setTestando(true);
        try {
            await aoTestar();
        } finally {
            setTestando(false);
        }
    }

    const ehTunel = urlTeste.includes("devtunnels.ms");
    const estilos =
        tipo === "erro"
            ? "border-rose-500/45 bg-rose-500/10 text-rose-200"
            : "border-amber-500/45 bg-amber-500/10 text-amber-100";

    return (
        <div className={`mb-5 rounded-xl border p-4 text-sm ${estilos}`}>
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div className="space-y-1">
                    <p className="flex items-center gap-2 font-semibold">
                        <i className="fa-solid fa-triangle-exclamation"></i>
                        <span>{titulo}</span>
                    </p>
                    <p className="text-xs opacity-90">{mensagem}</p>
                    {ehTunel && (
                        <p className="text-xs opacity-80">
                            Se estiver usando <strong>Dev Tunnels</strong>, abra a URL do túnel no navegador uma vez para clicar em <em>Continue</em> e depois clique em <strong>Testar / Autorizar Conexão</strong>.
                        </p>
                    )}
                    {dicaExtra && <p className="text-xs opacity-85">{dicaExtra}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                        href={urlTeste}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="botao-escuro text-xs"
                    >
                        <i className="fa-solid fa-arrow-up-right-from-square"></i>
                        <span>Liberar Túnel / URL</span>
                    </a>

                    <button
                        type="button"
                        onClick={() => void lidarComTeste()}
                        disabled={testando}
                        className="botao-rosa text-xs"
                    >
                        <i
                            className={`fa-solid ${
                                testando ? "fa-spinner fa-spin" : "fa-plug-circle-check"
                            }`}
                        ></i>
                        <span>
                            {testando ? "Testando..." : "Testar / Autorizar Conexão"}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AvisoConexaoApi;

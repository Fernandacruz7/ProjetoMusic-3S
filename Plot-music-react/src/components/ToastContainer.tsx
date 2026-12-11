import { useEffect, useState } from "react";
import { assinarToasts, type ToastItem } from "../services/toastService";

function ToastContainer() {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    useEffect(() => {
        return assinarToasts((novoToast) => {
            setToasts((atual) => [...atual, novoToast]);

            window.setTimeout(() => {
                setToasts((atual) => atual.filter((item) => item.id !== novoToast.id));
            }, 4000);
        });
    }, []);

    if (toasts.length === 0) return null;

    function iconePorTipo(tipo: ToastItem["tipo"]) {
        if (tipo === "sucesso") return "fa-solid fa-circle-check";
        if (tipo === "erro") return "fa-solid fa-circle-exclamation";
        return "fa-solid fa-circle-info";
    }

    return (
        <div className="toast-container" aria-live="polite">
            {toasts.map((toast) => (
                <div key={toast.id} className={`toast-item toast-${toast.tipo}`}>
                    <div className="toast-conteudo">
                        <i className={iconePorTipo(toast.tipo)}></i>
                        <span>{toast.mensagem}</span>
                    </div>
                    <button
                        type="button"
                        className="toast-fechar"
                        aria-label="Fechar aviso"
                        onClick={() =>
                            setToasts((atual) => atual.filter((item) => item.id !== toast.id))
                        }
                    >
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
            ))}
        </div>
    );
}

export default ToastContainer;

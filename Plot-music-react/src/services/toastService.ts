export type TipoToast = "sucesso" | "erro" | "info";

export interface ToastItem {
    id: number;
    tipo: TipoToast;
    mensagem: string;
}

const EVENTO_TOAST = "plotmusic:toast";
let proximoId = 1;

export function emitirToast(tipo: TipoToast, mensagem: string): void {
    const detalhe: ToastItem = {
        id: proximoId++,
        tipo,
        mensagem,
    };

    window.dispatchEvent(new CustomEvent<ToastItem>(EVENTO_TOAST, { detail: detalhe }));
}

export const notificarSucesso = (mensagem: string) => emitirToast("sucesso", mensagem);
export const notificarErro = (mensagem: string) => emitirToast("erro", mensagem);
export const notificarInfo = (mensagem: string) => emitirToast("info", mensagem);

export function assinarToasts(callback: (toast: ToastItem) => void): () => void {
    function listener(evento: Event) {
        const custom = evento as CustomEvent<ToastItem>;
        if (custom.detail) {
            callback(custom.detail);
        }
    }

    window.addEventListener(EVENTO_TOAST, listener);
    return () => window.removeEventListener(EVENTO_TOAST, listener);
}

import axios from "axios";
import { encerrarSessao, obterToken } from "../services/sessaoService";
import { notificarErro } from "../services/toastService";

const baseURL = import.meta.env.VITE_API_URL || "https://localhost:7109/api/";

export const api = axios.create({
    baseURL,
});

api.interceptors.request.use((config) => {
    const token = obterToken();

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const url = error.config?.url ?? "";
            const ehRotaLogin = url.toLowerCase().includes("login");

            if (!ehRotaLogin && obterToken()) {
                encerrarSessao();
                notificarErro("Sua sessão expirou. Faça login novamente.");
                if (window.location.pathname !== "/") {
                    window.location.href = "/";
                }
            }
        }

        return Promise.reject(error);
    }
);

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

function extrairDestinoProxy(urlConfigurada: string | undefined, fallback: string) {
    const candidata =
        urlConfigurada && /^https?:\/\//i.test(urlConfigurada.trim())
            ? urlConfigurada.trim()
            : fallback;

    const url = new URL(candidata);
    const basePath = url.pathname.replace(/\/+$/, "") || "/api";

    return {
        target: url.origin,
        basePath,
    };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");

    const musicProxy = extrairDestinoProxy(
        env.VITE_MUSIC_API_URL,
        env.VITE_MUSIC_PROXY_TARGET || "https://localhost:7109"
    );
    const eventsProxy = extrairDestinoProxy(
        env.VITE_EVENTS_API_URL,
        env.VITE_EVENTS_PROXY_TARGET || "https://localhost:7290"
    );

    const criarOpcoesProxy = (
        prefixo: string,
        destino: { target: string; basePath: string }
    ) => ({
        target: destino.target,
        changeOrigin: true,
        secure: false,
        timeout: 10000,
        proxyTimeout: 10000,
        headers: {
            "X-Tunnel-Skip-AntiPhishing-Page": "true",
        },
        rewrite: (path: string) =>
            path.replace(new RegExp(`^${prefixo}`), destino.basePath),
    });

    return {
        plugins: [react(), tailwindcss()],
        server: {
            port: 3001,
            strictPort: true,
            proxy: {
                "/proxy-music": criarOpcoesProxy("/proxy-music", musicProxy),
                "/proxy-events": criarOpcoesProxy("/proxy-events", eventsProxy),
                "/music-api": criarOpcoesProxy("/music-api", musicProxy),
                "/events-api": criarOpcoesProxy("/events-api", eventsProxy),
            },
        },
        preview: {
            port: 3001,
        },
    };
});

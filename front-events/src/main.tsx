import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { processarSsoNaUrl } from "./services/sessaoService";
import App from "./App.tsx";
import "./index.css";

// Executa de forma síncrona antes de montar o roteador e verificar rotas protegidas
processarSsoNaUrl();

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>
);

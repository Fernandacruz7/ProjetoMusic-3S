import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RotaProtegida from "./components/RotaProtegida";
import GerenciarLetrasPage from "./pages/GerenciarLetrasPage";
import GerenciarShowsPage from "./pages/GerenciarShowsPage";
import LetraImersivaPage from "./pages/LetraImersivaPage";
import LoginPage from "./pages/LoginPage";
import ShowsPage from "./pages/ShowsPage";
import { processarSsoNaUrl } from "./services/sessaoService";

processarSsoNaUrl();

function App() {
    useEffect(() => {
        processarSsoNaUrl();
    }, []);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ShowsPage />} />
                <Route path="/shows" element={<ShowsPage />} />
                <Route path="/letra/:idMusica" element={<LetraImersivaPage />} />
                <Route path="/login" element={<LoginPage />} />

                <Route
                    path="/gerenciar-letras"
                    element={
                        <RotaProtegida somenteAdmin>
                            <GerenciarLetrasPage />
                        </RotaProtegida>
                    }
                />
                <Route
                    path="/gerenciar/letras"
                    element={
                        <RotaProtegida somenteAdmin>
                            <GerenciarLetrasPage />
                        </RotaProtegida>
                    }
                />

                <Route
                    path="/gerenciar-shows"
                    element={
                        <RotaProtegida somenteAdmin>
                            <GerenciarShowsPage />
                        </RotaProtegida>
                    }
                />
                <Route
                    path="/gerenciar/shows"
                    element={
                        <RotaProtegida somenteAdmin>
                            <GerenciarShowsPage />
                        </RotaProtegida>
                    }
                />

                <Route path="*" element={<Navigate to="/shows" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;

import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import PlayerBar from "./components/PlayerBar";
import ToastContainer from "./components/ToastContainer";
import { PlayerProvider } from "./contexts/PlayerContext";
import AlbumDetalhes from "./pages/Albuns/AlbumDetalhes";
import Albuns from "./pages/Albuns/Albuns";
import ArtistaDetalhes from "./pages/Artistas/ArtistaDetalhes";
import Artistas from "./pages/Artistas/Artistas";
import Generos from "./pages/Generos/Generos";
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import Musicas from "./pages/Musicas/Musicas";
import NaoEncontrada from "./pages/NaoEncontrada/NaoEncontrada";
import Perfil from "./pages/Perfil/Perfil";
import Usuarios from "./pages/Usuarios/Usuarios";
import RotaProtegida from "./routes/RotaProtegida";
import { processarSsoNaUrl } from "./services/sessaoService";

processarSsoNaUrl();

function App() {
    useEffect(() => {
        processarSsoNaUrl();
    }, []);
    return (
        <BrowserRouter>
            <PlayerProvider>
                <ToastContainer />

                <Routes>
                    <Route path="/" element={<Login />} />

                    <Route element={<RotaProtegida />}>
                        <Route path="/home" element={<Home />} />
                        <Route path="/artistas" element={<Artistas />} />
                        <Route path="/artistas/:id" element={<ArtistaDetalhes />} />
                        <Route path="/albuns" element={<Albuns />} />
                        <Route path="/albuns/:id" element={<AlbumDetalhes />} />
                        <Route path="/musicas" element={<Musicas />} />
                        <Route path="/generos" element={<Generos />} />
                        <Route path="/perfil" element={<Perfil />} />
                    </Route>

                    <Route element={<RotaProtegida perfilPermitido="Admin" />}>
                        <Route path="/usuarios" element={<Usuarios />} />
                    </Route>

                    <Route path="*" element={<NaoEncontrada />} />
                </Routes>

                <PlayerBar />
            </PlayerProvider>
        </BrowserRouter>
    );
}

export default App;

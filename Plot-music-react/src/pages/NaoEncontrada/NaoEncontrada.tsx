import { Link } from "react-router-dom";
import disco404 from "../../assets/disco-plot.svg";
import "./NaoEncontrada.css";

function NaoEncontrada() {
    return (
        <main className="pagina-404">
            <img
                src={disco404}
                alt="Disco de vinil com erro 404"
                className="imagem-404"
            />

            <h1>Faixa não encontrada!</h1>

            <p>
                Parece que essa página pulou do álbum. Mas calma, ainda temos muita música
                para você descobrir no Vybe Music!
            </p>

            <Link to="/home" className="botao-404">
                <i className="fa-solid fa-compact-disc"></i>
                Voltar ao catálogo
            </Link>
        </main>
    );
}

export default NaoEncontrada;

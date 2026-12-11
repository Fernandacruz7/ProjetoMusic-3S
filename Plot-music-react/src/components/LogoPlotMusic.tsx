interface Props {
    tamanho?: "sidebar" | "login";
}

function LogoPlotMusic({ tamanho = "sidebar" }: Props) {
    return (
        <div className={`marca-plotmusic marca-${tamanho}`}>
            <span className="marca-icone" aria-hidden="true">
                <i className="fa-solid fa-wave-square"></i>
            </span>
            <span className="marca-vybe-music">Vybe Music</span>
        </div>
    );
}

export default LogoPlotMusic;

interface LogoVybeMusicProps {
    tamanho?: "sidebar" | "login";
}

function LogoVybeMusic({ tamanho = "sidebar" }: LogoVybeMusicProps) {
    return (
        <div
            className={`marca-plotmusic ${
                tamanho === "login" ? "marca-login" : "marca-sidebar"
            }`}
        >
            <span className="marca-icone" aria-hidden="true">
                <i className="fa-solid fa-headphones"></i>
            </span>
            <span className="marca-vybe-music">Vybe Music</span>
        </div>
    );
}

export default LogoVybeMusic;

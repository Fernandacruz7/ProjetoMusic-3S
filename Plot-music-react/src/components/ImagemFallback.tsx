import { useState } from "react";

interface Props {
    src?: string | null;
    alt: string;
    icone?: string;
    textoFallback?: string;
    className?: string;
}

function ImagemFallback({
    src,
    alt,
    icone = "fa-solid fa-compact-disc",
    textoFallback = "Sem imagem",
    className = "",
}: Props) {
    const [erroCarga, setErroCarga] = useState(false);

    if (!src || erroCarga) {
        return (
            <div className={`imagem-fallback ${className}`}>
                <i className={icone}></i>
                <span>{textoFallback}</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            className={className}
            onError={() => setErroCarga(true)}
        />
    );
}

export default ImagemFallback;

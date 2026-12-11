interface DadosArtistaForm {
    nome: string;
    modoImagem: "arquivo" | "url";
    arquivoImagem: File | null;
    imagemURL: string;
}

export function atualizarDadosArtista({
    nome,
    modoImagem,
    arquivoImagem,
    imagemURL,
}: DadosArtistaForm): FormData {
    const dados = new FormData();
    dados.append("Nome", nome.trim());

    // Regra de validação do ArtistaDTO: enviar ArquivoImagem OU ImagemURL, nunca ambos
    if (modoImagem === "arquivo" && arquivoImagem) {
        dados.append("ArquivoImagem", arquivoImagem);
    } else if (modoImagem === "url" && imagemURL.trim()) {
        dados.append("ImagemURL", imagemURL.trim());
    }

    return dados;
}

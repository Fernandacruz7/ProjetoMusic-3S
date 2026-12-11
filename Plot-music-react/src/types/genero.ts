export interface Genero {
    idGenero: number;
    nome: string | null;
    descricao: string | null;
}

export interface GeneroDTO {
    nome: string;
    descricao?: string | null;
}

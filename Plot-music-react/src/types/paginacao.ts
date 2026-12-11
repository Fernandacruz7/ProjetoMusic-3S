export interface RespostaPaginada<T> {
    items: T[];
    total: number;
    pagina: number;
    tamanhoPagina: number;
}

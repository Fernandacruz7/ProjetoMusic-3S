import type { LoginDTO, RespostaLogin } from "../types/auth";
import { api } from "./api";

export async function fazerLogin(dados: LoginDTO): Promise<RespostaLogin> {
    const resposta = await api.post<RespostaLogin>("Login", dados);
    return resposta.data;
}

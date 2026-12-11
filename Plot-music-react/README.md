# Vybe Music — Front-end (React + TypeScript)

Interface web do **Vybe Music** em **React**, **TypeScript** e **Vite**, integrada à API **PlotMusic.WebAPI** (.NET 10 / C#).

## Stack Utilizada

- React 19 + TypeScript
- Vite (configurado na porta `3000` para compatibilidade com o CORS da API)
- React Router DOM 7
- Axios (com interceptors de Bearer Token e tratamento de sessão expirada `401`)
- CSS puro com identidade visual de streaming dark do **Vybe Music** (`#070812`, `#0F1123`, `#8B5CF6`, `#10B981`, fonte **Fredoka** e **FontAwesome 6**)

## Pré-requisitos

- Node.js 18+ e npm
- API **PlotMusic.WebAPI** em execução (SQL Server configurado conforme `PlotMusicDatabase.sql`)

## Configuração do Ambiente (`.env`)

1. Copie o arquivo de exemplo ou edite o `.env` na raiz do projeto:

```bash
cp .env.example .env
```

2. Defina a variável `VITE_API_URL` apontando para a URL da sua API (terminando com `/api/`):

```env
# Perfil HTTPS (launchSettings.json)
VITE_API_URL=https://localhost:7109/api/

# Ou perfil HTTP (launchSettings.json)
# VITE_API_URL=http://localhost:5148/api/
```

> **Nota sobre CORS e Porta:** O `Program.cs` da `PlotMusic.WebAPI` libera a origem `http://localhost:3000`. Por isso, o `vite.config.ts` já executa o servidor de desenvolvimento na porta `3000`.

## Como Executar

```bash
# 1. Instalar as dependências
npm install

# 2. Rodar em modo de desenvolvimento (http://localhost:3000)
npm run dev

# 3. Verificar tipos e gerar build de produção
npm run build

# 4. Executar o linter
npm run lint
```

## Funcionalidades Implementadas

- **Autenticação e Cadastro:** Login (`POST /api/Login`) e criação de conta pública (`POST /api/Usuario`), persistência de JWT em `sessionStorage` e proteção de rotas privadas.
- **Dashboard (`/home`):** Métricas do catálogo, álbum em destaque, filtro por gênero, artistas em destaque, álbuns recentes e lista de músicas.
- **Artistas (`/artistas` e `/artistas/:id`):** CRUD completo com upload de arquivo ou URL (`multipart/form-data`), paginação, busca, fallback elegante para imagens e página de discografia (álbuns e músicas do artista).
- **Álbuns (`/albuns` e `/albuns/:id`):** CRUD completo com upload de capa ou URL (`multipart/form-data`), filtro por artista, paginação e página de faixas do álbum.
- **Músicas (`/musicas`):** CRUD completo (`application/json`) com selects dinâmicos de artista, álbum e gênero, modal rápido de novo gênero e conversão automática entre `mm:ss` e `TimeOnly` (`HH:mm:ss`).
- **Gêneros (`/generos`):** CRUD completo de gêneros musicais (`Nome` e `Descricao`).
- **Meu Perfil (`/perfil`):** Visualização da conta (`DataCriacao` formatada) e atualização dos dados do usuário autenticado.
- **Usuários & Perfis (`/usuarios` - exclusivo `Administrador`):** Gestão completa de contas (`UsuarioController`) e perfis de acesso (`PerfilController`).

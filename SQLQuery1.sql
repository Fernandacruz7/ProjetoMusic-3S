CREATE DATABASE VybeEventsDB;
GO


USE VybeEventsDB;
GO


-- 1. Tabela de Usuários da nova API (responsáveis por cadastrar letras e shows)
CREATE TABLE Usuario (
    IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
    Nome VARCHAR(120) NOT NULL,
    Email VARCHAR(150) NOT NULL UNIQUE,
    Senha VARCHAR(255) NOT NULL,
    Perfil VARCHAR(50) DEFAULT 'Colaborador', -- 'Admin', 'Colaborador', 'Usuario'
    IdUsuarioPrincipal INT NULL -- Opcional: ID correspondente do usuário na API principal
);
GO


-- 2. Tabela de Letras das Músicas (vinculada ao IdMusica da API principal e ao Usuario que cadastrou)
CREATE TABLE LetraMusica (
    IdLetra INT IDENTITY(1,1) PRIMARY KEY,
    IdMusica INT NOT NULL UNIQUE, -- ID da música vinda da API principal
    IdUsuario INT NOT NULL,       -- Usuário desta API que cadastrou/editou a letra
    Conteudo NVARCHAR(MAX) NOT NULL,
    Compositores VARCHAR(200) NULL,
    CONSTRAINT FK_LetraMusica_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario)
);
GO


-- 3. Tabela de Próximos Shows (vinculada ao IdArtista da API principal e ao Usuario que cadastrou)
CREATE TABLE Show (
    IdShow INT IDENTITY(1,1) PRIMARY KEY,
    IdArtista INT NOT NULL, -- ID do artista vindo da API principal
    IdUsuario INT NOT NULL, -- Usuário desta API que cadastrou o show
    TituloTurne VARCHAR(150) NOT NULL,
    DataHora DATETIME NOT NULL,
    Cidade VARCHAR(100) NOT NULL,
    LocalEvento VARCHAR(150) NOT NULL,
    PrecoIngresso DECIMAL(10,2) NULL,
    Status VARCHAR(50) DEFAULT 'Ingressos Disponíveis', -- 'Ingressos Disponíveis', 'Esgotado'
    CONSTRAINT FK_Show_Usuario FOREIGN KEY (IdUsuario) REFERENCES Usuario(IdUsuario)
);
GO


-- Dados Iniciais de Exemplo
INSERT INTO Usuario (Nome, Email, Senha, Perfil, IdUsuarioPrincipal)
VALUES 
('Administrador Vybe', 'admin@vybemusic.com', '12345678', 'Admin', 1);
GO


INSERT INTO Show (IdArtista, IdUsuario, TituloTurne, DataHora, Cidade, LocalEvento, PrecoIngresso, Status)
VALUES
(1, 1, 'Boiadeira Internacional Tour', '2026-12-18T22:00:00', 'São Paulo – SP', 'Allianz Parque', 180.00, 'Ingressos Disponíveis'),
(2, 1, 'Eternal Sunshine World Tour', '2027-01-22T21:00:00', 'Rio de Janeiro – RJ', 'Estádio Nilton Santos', 450.00, 'Esgotado'),
(3, 1, 'Vaquejada & Piseiro Ao Vivo', '2026-12-27T23:00:00', 'Fortaleza – CE', 'Arena Castelão', 120.00, 'Ingressos Disponíveis'),
(4, 1, 'The Big Steppers Experience', '2027-02-14T21:30:00', 'São Paulo – SP', 'Autódromo de Interlagos', 520.00, 'Ingressos Disponíveis'),
(5, 1, 'Baile do Livinho 10 Anos', '2026-12-20T23:30:00', 'São Caetano do Sul – SP', 'Espaço Verde Chico Mendes', 90.00, 'Ingressos Disponíveis'),
(6, 1, 'Titãs Encontro – Turnê Especial', '2027-01-15T21:00:00', 'Curitiba – PR', 'Pedreira Paulo Leminski', 210.00, 'Ingressos Disponíveis');
GO
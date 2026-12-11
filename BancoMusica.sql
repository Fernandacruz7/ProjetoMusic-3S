CREATE DATABASE PlotMusic;

USE PlotMusic;

--PERFIL
CREATE TABLE Perfil(
IdPerfil INT IDENTITY PRIMARY KEY,
Nome VARCHAR(100) NOT NULL
);

SELECT * FROM Perfil;

--USUARIO 
CREATE TABLE Usuario(
IdUsuario INT IDENTITY(1,1) PRIMARY KEY,
IdPerfil  INT NOT NULL,
Nome VARCHAR(100) NOT NULL,
Email VARCHAR(100) NOT NULL UNIQUE,
Senha VARCHAR(100) NOT NULL,
DataCriacao DATE DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT fk_UsuarioPerfil FOREIGN KEY (IdPerfil) REFERENCES Perfil(IdPerfil)
);
SELECT * FROM Usuario;


-- ARTISTA
CREATE TABLE Artista(
IdArtista INT IDENTITY(1,1) PRIMARY KEY,
Nome VARCHAR(100) NOT NULL,
ImagemURL VARCHAR(255)
);
SELECT * FROM Artista;

--ALBUM 
CREATE TABLE Album(
IdAlbum INT IDENTITY(1,1) PRIMARY KEY,
IdArtista INT NOT NULL,
Titulo VARCHAR(100),
AnoLancamento INT NOT NULL,
ImagemURL VARCHAR(255)

CONSTRAINT fk_AlbumArtista FOREIGN KEY (IdArtista) REFERENCES Artista(IdArtista) ON DELETE CASCADE

);
SELECT * FROM Album;

--GENERO
CREATE TABLE Genero(
IdGenero INT IDENTITY(1,1) PRIMARY KEY,
Nome VARCHAR(100),
Descricao TEXT 

);
SELECT * FROM Genero;

--MUSICA
CREATE TABLE Musica (
    IdMusica INT IDENTITY(1,1) PRIMARY KEY,
    IdAlbum INT NOT NULL,
    IdArtista INT NOT NULL,
    IdGenero INT NOT NULL,
    Titulo VARCHAR(100),
    Duracao TIME NOT NULL,

    CONSTRAINT fk_MusicaAlbum FOREIGN KEY (IdAlbum) 
        REFERENCES Album(IdAlbum) ON DELETE CASCADE,
        
    CONSTRAINT fk_MusicaArtista FOREIGN KEY (IdArtista) 
        REFERENCES Artista(IdArtista) ON DELETE NO ACTION, 
        
    CONSTRAINT fk_MusicaGenero FOREIGN KEY (IdGenero) 
        REFERENCES Genero(IdGenero) ON DELETE NO ACTION 
);
SELECT * FROM Musica;



---INSERT 

-- Inserir Perfis 
INSERT INTO Perfil (Nome) VALUES ('Administrador'), ('Comum');

-- Inserir Usuário 
INSERT INTO Usuario (Nome, Email, Senha, IdPerfil) 
VALUES ('Admin Plot', 'admin@plotmusic.com', '$2a$10$hashed_password_here', 1);

-- Inserir Gêneros 
INSERT INTO Genero (Nome, Descricao) VALUES 
('Rock', 'Estilo musical com guitarras marcantes e ritmo forte.'),
('MPB', 'Musica Popular Brasileira.');

-- Inserir Artista 
INSERT INTO Artista (Nome, ImagemURL) VALUES 
('Titãs', 'https://admin.cnnbrasil.com.br/wp-content/uploads/sites/12/2022/11/Copia-de-BW-20221024-Titas_Grupo_0524.jpg?w=1200&h=1200&crop=1');

-- Inserir Álbum 
INSERT INTO Album (Titulo, AnoLancamento, IdArtista, ImagemURL) VALUES 
('Cabeça Dinossauro', 1986, 1, 'https://upload.wikimedia.org/wikipedia/pt/6/6f/Tit%C3%A3s_1984.jpg?utm_source=pt.wikipedia.org&utm_campaign=index&utm_content=original' );

-- Inserir Músicas 
INSERT INTO Musica (Titulo, Duracao, IdAlbum, IdArtista, IdGenero) VALUES 
('Polícia', '00:02:07', 1, 1, 1 ),
('Homem Primata', '00:03:27', 1, 1, 1 );

SELECT * FROM Album;


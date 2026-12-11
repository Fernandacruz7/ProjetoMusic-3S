Pasta para áudios locais do Vybe Music.

Como vincular arquivos .mp3 reais às músicas cadastradas na API:
1. Nomeie o arquivo com uma das opções abaixo:
   - Pelo ID da música (ex: 14.mp3, 1.mp3, 2.mp3)
   - Pelo título exato da música (ex: Roça Roça em Mim.mp3)
   - Pelo slug em minúsculas sem acento (ex: roca-roca-em-mim.mp3)
2. Copie os arquivos .mp3 para esta pasta (public/audios/).
3. O Player identificará automaticamente o arquivo local ao reproduzir a faixa correspondente.
   Para músicas sem arquivo local nesta pasta, o player funcionará em modo silencioso simulado (avançando o tempo conforme a duração da API sem emitir áudio).

# Filme 02 — "Sua vitrine digital nunca fecha" · Roteiro para o ElevenLabs

Use a **mesma voz do filme 01** (Scott – Calm & Clear) e as mesmas configurações.
Gere **um único áudio**, lendo as 21 frases abaixo **na ordem**, com uma pausa
natural (~1 segundo) entre elas. Não altere nenhuma palavra.

```
Sua empresa tem horário para abrir.
E horário para fechar.
Mas seus clientes não têm horário para procurar.
Enquanto você descansa, alguém pode estar pesquisando seus produtos.
Comparando opções.
Buscando informações.
Decidindo onde comprar.
E sua empresa precisa estar presente nesse momento.
A ArmeTec desenvolve sites profissionais e catálogos digitais personalizados para apresentar sua empresa e valorizar seus produtos.
Imagens.
Categorias.
Especificações.
Informações.
Tudo organizado em um único lugar.
Sem precisar enviar dezenas de fotos pelo WhatsApp.
Sem precisar responder sempre às mesmas perguntas.
Seu cliente encontra o que procura, conhece seus produtos e chega até você mais preparado para comprar.
Pelo celular, notebook ou tablet.
24 horas por dia.
7 dias por semana.
ArmeTec. Sua vitrine digital nunca fecha.
```

Dica de pronúncia: se a voz ler "24" ou "7" de forma estranha, escreva
"Vinte e quatro horas por dia." e "Sete dias por semana." (o texto falado é o
mesmo).

## Onde cada frase entra no vídeo (início da fala)

| # | Frase | Início |
|---|-------|--------|
| 1 | Sua empresa tem horário para abrir. | 0:01.6 |
| 2 | E horário para fechar. | 0:09.6 |
| 3 | Mas seus clientes não têm horário para procurar. | 0:13.4 |
| 4 | Enquanto você descansa, alguém pode estar pesquisando seus produtos. | 0:20.8 |
| 5 | Comparando opções. | 0:25.8 |
| 6 | Buscando informações. | 0:29.6 |
| 7 | Decidindo onde comprar. | 0:34.2 |
| 8 | E sua empresa precisa estar presente nesse momento. | 0:38.9 |
| 9 | A ArmeTec desenvolve sites profissionais e catálogos digitais… | 0:44.6 |
| 10 | Imagens. | 0:53.8 |
| 11 | Categorias. | 0:57.2 |
| 12 | Especificações. | 1:00.8 |
| 13 | Informações. | 1:04.4 |
| 14 | Tudo organizado em um único lugar. | 1:08.0 |
| 15 | Sem precisar enviar dezenas de fotos pelo WhatsApp. | 1:12.6 |
| 16 | Sem precisar responder sempre às mesmas perguntas. | 1:19.8 |
| 17 | Seu cliente encontra o que procura… mais preparado para comprar. | 1:25.8 |
| 18 | Pelo celular, notebook ou tablet. | 1:34.6 |
| 19 | 24 horas por dia. | 1:39.6 |
| 20 | 7 dias por semana. | 1:44.2 |
| 21 | ArmeTec. Sua vitrine digital nunca fecha. | 1:49.4 |

## Encaixe (quando o MP3 chegar)

```bash
python3 scripts/film02/map-narration.py public/film02/audio/narracao.mp3
```

O script separa as 21 frases pelas pausas, posiciona cada uma no início da
cena correspondente (sem cortar palavras) e gera `public/film02/audio/narration.wav`.
Depois, ativar `AUDIO2.narration.enabled` em `src/film02/audio.ts` e renderizar.

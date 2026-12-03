---
name: copywriting
description: Cria copy, ganchos, roteiros narrados, legendas e hashtags para Reels, TikTok, anúncios e landing do Oficina em Ordem — sempre começando por pesquisa do que está funcionando no mercado. Use antes de escrever QUALQUER texto ou roteiro. A entrega vai obrigatoriamente para a skill supervisor.
---

# Copywriting — pesquisa primeiro, texto depois

## Etapa 1 — Pesquisa (agente pesquisador-mercado)
Antes de escrever, monte um **briefing de mercado** em `marketing/copy/<peça>/briefing.md`:
1. **O que está funcionando**: leia `docs/escritorio/CRIATIVOS.md`, o último `ranking.md` da skill analisar-reels e as métricas da semana (`marketing/metricas/`). Se houver acesso à web ou ao computador do dono, pesquise a Biblioteca de Anúncios da Meta e o TikTok (busca: "sistema oficina mecânica", "orçamento oficina", nomes dos concorrentes) e anote: gancho, formato, duração, dias no ar, comentários com objeções.
2. **Dor e linguagem real**: frases que mecânico usa (comentários, grupos, vídeos). Cite a fonte; sem fonte = "hipótese".
3. **Ângulo escolhido** (um só por peça): dor, demonstração, antes/depois, resultado do cliente do mecânico, oferta/preço, objeção ("não tenho tempo", "não sei mexer").
4. **3 referências** que vamos modelar (estrutura, nunca cópia).

## Etapa 2 — Escrever (agente copywriter)
- **Gancho** (0–1,5 s, ≤7 palavras falado + texto na tela): nomeia o público ou a dor. Gere **5 ganchos** e escolha 2 para teste A/B. Fórmulas que funcionam:
  - Chamado: "Mecânico, para tudo!" · Pergunta de dor: "Seu orçamento ainda é no papel?" · Número: "3 coisas que fazem o cliente recusar seu orçamento" · Contraste: "Oficina pequena, orçamento de oficina grande" · Erro: "Pare de mandar orçamento assim" · Curiosidade: "O que seu cliente pensa quando recebe isso"
- **Corpo**: um ângulo, uma ideia por frase, linguagem de balcão (peça, serviço, carro, cliente; nunca "solução", "plataforma", "gestão integrada").
- **Prova/benefício concreto**: tempo (2 minutos), confiança do cliente, PDF com logo. Só números verdadeiros do produto (planos em src/config/plans.ts).
- **CTA único**: "Teste grátis por 15 dias. Link na bio." (TikTok: "Link no perfil.")
- **Tamanho**: narração ~2,6 palavras/s. Reel/TikTok 15–30 s = 40–75 palavras.
- **Proibido**: inventar estatística, depoimento ou cliente; prometer resultado garantido; citar concorrente pelo nome; palavras que o Instagram/TikTok penalizam em anúncio ("ganhe dinheiro fácil").

## Etapa 3 — Entrega
Em `marketing/copy/<peça>/`:
- `roteiro.json` (formato do estúdio: id, text, speed, pause) + `cenas.md` (o que aparece na tela em cada fala)
- `legenda-instagram.md` (até 5 linhas + 5–8 hashtags) e `legenda-tiktok.md` (1–2 linhas + 3–5 hashtags)
- `ganchos.md` (5 opções, as 2 escolhidas marcadas)
Depois chame o **supervisor-criativo** (skill supervisor). Só produz vídeo depois do APROVADO.

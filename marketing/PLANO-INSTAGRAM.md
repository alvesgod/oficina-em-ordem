# Instagram — Oficina em Ordem (operado pelo Claude; o dono só posta)

## Perfil
- **@:** @oficinaem_ordem (criado)
- **Nome no perfil:** Oficina em Ordem | Orçamento em PDF
- **Bio:**
  Orçamento de oficina em PDF com a sua logo 🔧
  Pronto em 2 minutos, direto no WhatsApp do cliente
  Clientes, veículos e agenda num app só
  👇 Teste grátis por 15 dias
- **Foto de perfil:** marca/icone.svg (só o símbolo, lê bem em tamanho pequeno)
- **Destaques (capas em marca/destaques):** Como funciona · Orçamento PDF · Agenda · Histórico · Planos · Dúvidas

## Linha editorial (100% produto, sem vídeo caseiro)
Todos os vídeos são gerados por script (este estúdio), alternando 3D (three.js) e motion graphics 2D (HTML/CSS), sempre narrados com a voz Faber. 4 pilares em rodízio:
1. **Dor → solução** (papel some, letra ilegível, cliente desconfia do preço) — o que mais converte nos concorrentes analisados
2. **Demonstração** (o app no celular 3D fazendo a tarefa em segundos)
3. **Resultado para o cliente do mecânico** (o PDF bonito chegando no WhatsApp) — brecha que nenhum concorrente usa
4. **Oferta** (planos, teste grátis, "menos de R$ 1,70 por dia" no anual)

## Calendário — semanas 1 e 2
| Dia | Formato | Peça | Pilar |
|---|---|---|---|
| Seg S1 | Reel 3D 23s narrado | **Papel → PDF** (pronto: reels/papel-para-pdf-v2.mp4 — voz Faber) | 1 |
| Qua S1 | Reel motion graphics 28s narrado | "4 dinheiros que a oficina perde no papel" (pronto: reels/4-dinheiros.mp4) | 1 |
| Sex S1 | Reel 3D | Placa digitada → histórico completo do carro | 2 |
| Seg S2 | Reel 3D | "Seu cliente recebe isso" (WhatsApp + PDF) | 3 |
| Qua S2 | Carrossel | Antes × Depois do orçamento | 1 |
| Sex S2 | Reel 3D | Agenda: o telefone toca, visita marcada em 10s | 2 |
| Dom S2 | Post estático | Planos: anual R$ 49,90/mês | 4 |
Stories diários: enquete ("Seu orçamento hoje é: papel / WhatsApp / sistema?"), bastidor de atualização do app, repost dos reels.

## Legenda do Reel 1 (papel → PDF)
Orçamento no papel some, rasga e ninguém entende a letra. 📄❌
No Oficina em Ordem você monta o orçamento pelo celular e ele sai em PDF com a logo da sua oficina, pronto pra mandar no WhatsApp do cliente. ✅
Cliente vê um documento profissional → confia mais → aprova mais serviço.
🔧 Teste grátis por 15 dias. Link na bio.
#oficinamecanica #mecanico #mecanicoautomotivo #autocenter #orcamento #gestaodeoficina #oficina

## Padrão de todo reel (v2)
- Narração gerada: voz masculina **Faber** (Piper, padrão escolhido pelo dono). Alternativa feminina: `narrar.py ... dora` + `?voz=voz-dora` + batida sintetizada + efeitos (sem direitos autorais)
- Gancho em 1s ("Mecânico, para tudo!"), legenda palavra por palavra, carimbos de dor, cards do app, card final com preço, teste grátis e @oficinaem_ordem
- Pipeline: roteiro.json → `python3 /home/user/voz/narrar.py` → cena HTML lê voz/timeline.json → `node render.mjs` → `python3 mixar.py timeline sfx.json mix.wav` → ffmpeg junta

## Próximos roteiros 3D (mesmo estúdio, mesma marca)
1. **Histórico pela placa:** placa Mercosul 3D gira → "ABC1D23" digitada → linha do tempo 3D de serviços sobe (óleo 03/25, freio 08/25…). Texto: "Quanto você cobrou nesse carro da última vez? Agora você sabe."
2. **Seu cliente recebe isso:** celular do cliente 3D, notificação do WhatsApp, PDF abre com a logo. Texto: "Orçamento bonito fecha mais serviço."
3. **Agenda:** telefone antigo 3D tocando → vira o app → visita "Revisão · 08:00" encaixa no dia. Texto: "Cliente ligou? Marcou em 10 segundos."
4. **Preço:** moedas 3D formando "R$ 1,70/dia". Texto: "Menos que um café pra deixar sua oficina profissional."

## Rotina do Claude (operação)
- Segunda: produz os 3 reels + 2 carrosséis da semana, legendas e hashtags → entrega numa pasta pronta para postar
- Dono: posta nos dias marcados (ou agenda tudo de uma vez no Meta Business Suite)
- Sexta: dono manda prints das métricas (alcance, salvamentos, cliques no link) → analista-dados ajusta a próxima semana

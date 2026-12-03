---
name: analisar-reels
description: Analisa reels e vídeos de anúncio (nossos ou de concorrentes) para achar problemas que derrubam a conversão e propor soluções concretas. Use quando o dono enviar vídeos, pedir para avaliar um reel antes de postar, comparar criativos de concorrentes, ranquear um lote ("analise 100, tire os 10 melhores") ou modelar um criativo vencedor para o Oficina em Ordem.
---

# Analisar reels — Oficina em Ordem

Público: dono/mecânico de oficina pequena, assiste no celular, muitas vezes **sem som**, no meio do serviço. O reel só converte se em 1 segundo ele se reconhecer na dor.

## 1. Medir (nunca chutar)
Para cada vídeo:
```bash
python3 .claude/skills/analisar-reels/scripts/analisar.py VIDEO.mp4 PASTA_SAIDA
```
Gera `metricas.json` (duração, 9:16, cortes, maior trecho parado, volume LUFS, silêncio inicial, transcrição com tempos, palavras/min), `gancho.png` (0–3 s a cada 0,5 s) e `linha.png` (12 quadros do vídeo todo). **Abra os dois PNGs com Read e olhe**. Texto na tela, rosto, produto e CTA só se avaliam vendo. Lote: rode em todos os arquivos da pasta (pode paralelizar com `xargs -P4`).

Se a transcrição falhar por falta do modelo, use `HF_HUB_DISABLE_XET=1`. O modelo `small` do faster-whisper fica em cache após o primeiro uso.

## 2. Nota de conversão (0–100)
| # | Critério | Pts | Como medir |
|---|---|---|---|
| 1 | Gancho visual em ≤1 s (movimento, contraste, rosto ou dor reconhecível) | 15 | gancho.png 0–1 s |
| 2 | Gancho falado/escrito nomeia o público ou a dor ("Mecânico…", "orçamento no papel") | 12 | fala[0] + texto em 0–1,5 s |
| 3 | Funciona sem som (legenda/texto grande em toda fala) | 12 | linha.png |
| 4 | Ritmo: corte ou mudança visual forte a cada ≤3 s; nenhum trecho parado >4 s | 10 | mudancas_por_10s ≥3 e maior_trecho_parado_s ≤4 (cortes_* mede só corte seco) |
| 5 | Mostra o produto resolvendo (tela, resultado) antes de 40% do vídeo | 10 | linha.png |
| 6 | Benefício concreto (tempo, dinheiro, confiança do cliente) e não só função | 10 | fala |
| 7 | Prova/credibilidade (resultado, número, depoimento, PDF real) | 6 | linha.png |
| 8 | Oferta clara (teste grátis, preço, sem cartão) | 8 | fala + texto final |
| 9 | CTA único e visível nos últimos 3 s | 8 | linha.png final |
| 10 | Técnico: 9:16, áudio −16 a −12 LUFS, silêncio inicial <0,3 s, duração 15–35 s, texto fora das zonas da interface do Instagram (topo 220 px e base 380 px em 1920) | 9 | metricas.json |

## 3. Saída por vídeo
```
## <arquivo> — nota XX/100
Gancho (0–3 s): o que acontece
Problemas (do mais grave ao menos grave): critério → evidência (tempo em s) → impacto na conversão
Soluções: ação concreta, com texto/tempo exato a trocar
O que copiar: o elemento que funciona e por quê
```

## 4. Lote de concorrentes → top 10 → modelar
1. Analise todos e gere `ranking.md`: arquivo, marca, nota, dias no ar (se o nome do arquivo ou o dono informar; anúncio no ar há >30 dias = sinal de que dá lucro, peso +10), ângulo (dor, demonstração, antes/depois, oferta, prova).
2. Top 10 = maior nota ajustada, **no máximo 3 da mesma marca** e pelo menos 3 ângulos diferentes.
3. Para cada um dos 10, **modele sem copiar**: mesma estrutura de gancho, ritmo e ângulo, com a nossa marca, o nosso produto (orçamento em PDF com logo, histórico pela placa, agenda), a nossa oferta (15 dias grátis; anual R$ 49,90/mês) e as nossas brechas (mostrar o que o cliente do mecânico recebe; mostrar 1 tela simples; mostrar preço). Nunca usar nome, logo, frase exclusiva ou imagem do concorrente.
4. Entregue o roteiro de cada modelo no formato do estúdio (`marketing/reels/<nome>/roteiro.json` com falas e `speed`) + descrição de cena por fala, para virar vídeo 3D com `render.mjs`. Narração padrão: voz masculina Faber.

## 5. Antes de postar um reel nosso
Rode a análise. Nota <75 ou qualquer falha nos critérios 1, 3 ou 9 → corrigir antes de entregar ao dono.

## Benchmarks já observados (atualize a cada lote)
- Concorrentes (Garage App, Motex, omnia, WorkMotor…): dor do papel + teste grátis + CTA WhatsApp. Ninguém mostra o PDF que o cliente recebe nem o preço.
- Nosso reel 1 (papel-para-pdf v2, 3D): 23 s, 173 palavras/min, −14 LUFS, 6,1 mudanças/10 s, mas 6,1 s parado no trecho do celular (critério 4).
- Nosso reel 2 (4-dinheiros, motion graphics): 28,5 s, 174 palavras/min, −14 LUFS, 3,5 mudanças/10 s, 6 s parado na lista final.
- Mercado (109 anúncios para mecânicos, Biblioteca Meta 03/12/2026): mediana 55 s, **8,7 mudanças visuais/10 s**, 84% em 9:16, 58 no ar há >90 dias. Ganchos que mais duram: chamado direto ao público em faixa fixa, cena do amanhã, objeto do balcão, “Como NÃO fazer…”. Detalhes: marketing/copy/top10-concorrentes/.
- Regra derivada: em todo reel novo, quebrar qualquer trecho >4 s e mirar ≥8 mudanças visuais/10 s (o mercado está nesse ritmo).

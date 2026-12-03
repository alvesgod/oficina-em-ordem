# Escritório Oficina em Ordem — Manual de Operação

## 1. A ideia modelada (1 frase)
"O orçamento de papel vira um PDF profissional com a logo da oficina em 2 minutos, pelo celular."
Público: mecânico dono de oficina pequena (1–5 pessoas) que hoje usa bloco de papel/caderno/WhatsApp.
Promessa: parecer oficina grande sem virar escritório. Nada de ERP.

## 2. Produto v1 (só o que o mecânico pediu — o resto fica escondido)
| Categoria | Situação no código (GitHub main) | Ação |
|---|---|---|
| Orçamento/OS + PDF com logo + WhatsApp | ✅ pronto | Refinar visual do PDF |
| Clientes | 🟡 só tela | Ligar ao banco (sem migration) |
| Veículos + histórico do veículo | 🟡 só tela | Ligar ao banco + aba "histórico" (lista de OS da placa) |
| Busca por nome ou placa no Painel | ❌ | Campo único no topo do Painel |
| Agenda simples (visitas marcadas) | ❌ | 1 tabela `agenda_events` (migration) |
| Financeiro, CRM, Equipe | 🟡 telas vazias | **Esconder do menu na v1** (evita "app poluído") |

Menu v1: Painel (busca + hoje) · Orçamentos/OS · Agenda · Clientes · Veículos · Configurações.

## 3. Concorrentes reais (preços públicos, dez/2026 — conferir antes de usar em anúncio)
| Concorrente | Preço | O que modelar | Fraqueza a explorar |
|---|---|---|---|
| MecaniControl | grátis + R$ 59,90/mês | plano grátis como porta de entrada | aprovação pelo celular só no pago |
| MecaOS | R$ 90/mês (R$ 69 anual) | link de aprovação sem login | preço |
| MecanicaSystem | R$ 100/mês | aprovação pelo celular | preço |
| oficina.app | R$ 73,90 / R$ 99,90 | páginas "X vs nós" para SEO | WhatsApp manual |
| Oficina Integrada | R$ 99–299+/mês | portal do cliente | caro, por usuário |
| OnMotor | app grátis, gestão R$ 32–379 | app gratuito | gestão paga e complexa |
| Moven / WorkMotor / MecaLink | R$ 77–247 | teste 7 dias sem cartão | ERP completo = complexo |

Leitura: o mercado vende **ERP completo** (estoque, NF-e, financeiro). Ninguém se posiciona como **"o substituto do bloco de papel"**. Esse é o espaço.
Dado de mercado: levantamento RepareCar (2026) — 65% das oficinas pequenas/médias não usam sistema de gestão.

## 4. Oferta (hipótese a validar com dados)
- Plano único: **R$ 49,90/mês** (abaixo de todos os pagos acima), 15 dias grátis sem cartão (já implementado).
- Anual: R$ 449 (≈ 2,5 meses grátis) — downsell para quem recusar o mensal.
- **Order bumps (no checkout, 1 clique):**
  1. "Oficina pronta em 24h" — nós cadastramos logo, dados e 20 serviços mais comuns: R$ 47.
  2. Pacote de mensagens prontas de WhatsApp (orçamento, carro pronto, cobrança gentil, revisão): R$ 19.
- **Upsells (pós-compra):**
  1. Kit físico: etiquetas de troca de óleo / adesivo de para-brisa com a logo da oficina (gera retorno do cliente): R$ 97.
  2. Montagem do Google Meu Negócio da oficina: R$ 147.
  3. Plano Pro (futuro): lembretes de revisão automáticos + mais usuários.
- Bloqueio atual: pagamento NÃO está implementado. Recomendação: checkout externo (Kiwify/Hotmart/Asaas) com bump nativo, liberando o acesso por webhook.

## 5. 10 cenários
1. **Conservador:** só orçamento+PDF, R$ 29,90, venda por indicação → barato, crescimento lento.
2. **Recomendado:** v1 enxuta (seção 2), R$ 49,90, Instagram + tráfego para teste grátis.
3. **Freemium:** 5 orçamentos/mês grátis, paga para ilimitado (modelo MecaniControl/OnMotor).
4. **Parceria com autopeças:** a loja de peças oferece o app para os mecânicos clientes.
5. **Distribuidor de óleo/marca:** co-branding nas etiquetas e no PDF.
6. **Venda direta porta a porta / WhatsApp** em 1 cidade para validar antes de anunciar.
7. **Especialização** (motos, injeção, ar-condicionado) com modelos de orçamento prontos por nicho.
8. **Serviço + software:** "secretária" humana que monta orçamentos pelo mecânico (ticket maior, não escala).
9. **Escola/curso de mecânica:** licença para alunos aprenderem a orçar → canal de aquisição futura.
10. **Risco:** concorrente grande lança plano barato simples → defesa = marca forte no Instagram + simplicidade real.

## 6. Organograma
Você (aprova) → Diretor de Operações (Claude, sessão principal) → agentes em `.claude/agents/`:
| Núcleo | Agente | Entrega |
|---|---|---|
| Estratégia | estrategista-produto | revisa ideias com você, 10 cenários, prioridades |
| Estratégia | analista-ofertas | preço, bumps, upsells, checkout |
| Produto | arquiteto-produto | plano técnico, migrations, segurança |
| Produto | desenvolvedor | implementa etapas em branch + PR |
| Produto | revisor-qa | testes, revisão de código, celular |
| Marketing | pesquisador-mercado | concorrentes, Biblioteca de Anúncios, perfis modelo |
| Marketing | copywriter | bio, legendas, anúncios, páginas |
| Marketing | designer-marca | logo, identidade, capas de destaques, carrosséis |
| Marketing | social-media | gestão do Instagram, calendário, destaques |
| Marketing | criador-conteudo | roteiros de reels, vídeos 3D, análise de virais |
| Marketing | gestor-trafego | campanhas Meta/Google, testes de criativo |
| Dados | analista-dados | métricas do funil e do app, relatório semanal |
| Clientes | vendas-whatsapp | roteiro de atendimento e follow-up de teste grátis |
| Clientes | sucesso-cliente | onboarding, suporte, evitar cancelamento |
| Proteção | juridico-lgpd | termos, privacidade, regras de anúncio |

## 7. Fluxo de trabalho
1. Você manda ideia/pedido → Diretor distribui → agentes entregam → Diretor revisa → você só **aprova/recusa**.
2. Código: branch por etapa → testes → PR → você aprova → merge.
3. Marketing: pauta semanal (segunda) → peças prontas (quarta) → aprovação → você publica (até termos acesso à Meta).
4. Toda sexta: relatório do analista-dados.

## 8. O que só você pode fazer (sua lista de tarefas)
- [ ] Dar acesso de escrita do GitHub a esta sessão (eu peço; você aprova).
- [ ] Criar/ligar: conta Instagram profissional, Meta Business, conta de anúncios, CNPJ/MEI para checkout.
- [ ] Gravar vídeos reais na oficina (rosto/mão do mecânico converte mais que só 3D).
- [ ] Enviar prints dos criativos e dos anúncios ativos que viu (Biblioteca de Anúncios exige login da Meta).
- [ ] Aprovar preço e nome/logo.

## 9. Limites honestos
- Não consigo publicar no Instagram nem gastar verba sem acesso às contas.
- Não consigo assistir vídeos: analiso reels por prints, legenda, duração, comentários e métricas que você mandar.
- Números de concorrentes vêm de páginas públicas e mudam; sempre reverificados antes de virar anúncio.

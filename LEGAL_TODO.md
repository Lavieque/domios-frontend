# Páginas legais — o que falta antes de publicar

As páginas legais estão escritas e no ar em `site/i18n/legal.pt.ts` e `site/i18n/legal.en.ts`
(DomiOS_Plano_Legal_Publico.md, fase 2).

**Os marcadores foram preenchidos a 2026-12-15.** Nenhuma página abre já com o aviso vermelho de
rascunho. O aviso não foi desligado: `hasPlaceholders` em `site/pages/LegalPage.tsx` continua a
varrer o título, o lede e todas as secções, e volta sozinho se algum marcador reaparecer.

## O que ficou escrito

| Dado | Valor |
|---|---|
| Entidade | Virgílio Jorge José |
| NIF | 287157172 |
| Morada | Rua dos Colégios, 121, 1.º esquerdo, 3770-221 Oliveira do Bairro, Portugal |
| Apoio e remoção de conteúdo | `apoio@domios.pt` |
| Proteção de dados | `privacidade@domios.pt` |

Os dois endereços são alias da caixa geral do autor. Decisões tomadas ao escrever:

- **Não há endereço dedicado à remoção de conteúdo.** A remoção vai para `apoio@domios.pt`, e a
  frase da página «Sobre» que prometia um endereço dedicado passou a dizer só onde os pedidos são
  recebidos. Se um dia houver `remocao@`, é aqui que se volta.
- **Não há contacto alternativo.** A decisão aberta 4 do plano fechou-se por reescrita: a secção 1
  da privacidade deixou de prometer quem responde na ausência do responsável e diz que
  `privacidade@domios.pt` é o endereço único e que é o responsável que o lê. Se um dia houver
  segunda pessoa, é aqui que se volta, porque a promessa tem de voltar com ela.
- **Não há fornecedor de alojamento.** A Api e o Postgres correm em equipamento do próprio
  responsável, em Portugal, e as cópias de segurança cifradas ficam no mesmo equipamento. As duas
  linhas da secção 5 juntaram-se numa só, que o diz por essas palavras em vez de nomear uma empresa
  que não existe.
- **A Vercel entrou na lista de subcontratantes.** Aloja e entrega a aplicação web desde
  2026-10-26 e não estava nomeada. Trata endereços IP e metadados dos pedidos ao site; os dados da
  casa viajam noutra ligação e não passam por lá.

## Por fazer

1. **Confirmar que os dois alias chegam a alguém.** Mandar um email para `apoio@domios.pt` e outro
   para `privacidade@domios.pt`, de fora, e confirmar que chegam.
2. **Responder sempre pelo alias, nunca pela caixa geral.** Caso contrário o titular dos dados fica
   com o endereço pessoal do responsável e passa a escrever para lá.
3. **Filtro ou etiqueta por alias na caixa geral.** O prazo é por pedido, não por caixa: um mês para
   um pedido de titular (RGPD, artigo 12.º, n.º 3) e 72 horas para notificar uma violação à CNPD
   (artigo 33.º). Numa caixa única misturada com o resto do correio é onde um pedido se perde.
4. **Publicar.** `npm run build:site` e abrir as dez rotas: `/termos`, `/privacidade`, `/cookies`,
   `/remocao-de-conteudo`, `/sobre`, e as mesmas sob `/en`.

## O que não está aqui

- **Revisão por advogado.** As partes marcadas `[advogado]` no plano continuam por confirmar: os
  limites de responsabilidade, a idade mínima (está escrito 16 anos), o fundamento de transferência
  para fora do EEE, o texto da origem pessoal e os dados da entidade agora escritos.
- **Banner de cookies.** Não existe porque não há analítica nem rastreadores: a página de cookies
  diz isso e explica que, havendo-os um dia, o consentimento vem primeiro. Se alguém acrescentar
  analítica, o banner deixa de ser opcional.
- **Exportação e apagamento da conta por si.** Não existem na app: verificado, a Api não tem endpoint
  de apagamento de conta nem de exportação. Os textos dizem por isso a verdade — pedem-se pelo
  endereço de privacidade, com resposta num mês — e dizem que ainda não há botão. Quando os botões
  existirem, voltar a estas frases (Termos 11, Privacidade 8) e simplificá-las.

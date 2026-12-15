import type { Dict } from "./types";

/**
 * As páginas legais em português (DomiOS_Plano_Legal_Publico.md, fase 2). O português é a fonte;
 * `legal.en.ts` tem de ter exactamente as mesmas chaves e os mesmos `id` de secção.
 *
 * Os marcadores `{{...}}` foram preenchidos a 15 de dezembro de 2026: entidade, NIF, morada e
 * endereços de email. O aviso de rascunho continua a existir e volta sozinho se algum marcador
 * reaparecer no texto. O que ainda falta está em LEGAL_TODO.md, na raiz deste repositório.
 */
export const legalPt: Dict["legal"] = {
  navTitle: "Legal",
  updated: "Última atualização: 15 de dezembro de 2026",
  onThisPage: "Nesta página",
  draftTitle: "Rascunho: não publicar assim",
  draftText:
    "Esta página ainda tem campos por preencher, marcados entre chaves duplas. Enquanto estiverem no texto, não serve como documento legal do serviço.",
  pages: {
    terms: {
      slug: "termos",
      navLabel: "Termos de serviço",
      title: "Termos de serviço",
      lede: "As condições em que o DomiOS é prestado e usado. Lei portuguesa.",
      sections: [
        {
          id: "quem",
          heading: "1. Quem presta o serviço",
          paragraphs: [
            "O DomiOS é prestado por Virgílio Jorge José, NIF 287157172, com sede em Rua dos Colégios, 121, 1.º esquerdo, 3770-221 Oliveira do Bairro, Portugal — adiante, “o DomiOS” ou “nós”.",
            "Contacto para assuntos do serviço: apoio@domios.pt. Para dados pessoais, ver a Política de privacidade. Para pedidos de remoção de conteúdo, ver a página de Remoção de conteúdo.",
          ],
        },
        {
          id: "o-que-e",
          heading: "2. O que o DomiOS é, e o que não é",
          paragraphs: [
            "O DomiOS organiza a comida de uma casa: despensa, receitas, ementas, plano de refeições, lista de compras e comparação de preços observados no retalho.",
            "O DomiOS não é um retalhista, não vende nada e não está associado a nenhuma cadeia de supermercados. Não presta serviços médicos nem de nutrição.",
          ],
        },
        {
          id: "conta",
          heading: "3. Conta",
          paragraphs: [
            "A conta é pessoal. Quem a cria responde pelo que nela se faz e por manter a palavra-passe em segredo.",
            "O serviço não se destina a menores de 16 anos. Quem convidar outra pessoa para a sua casa no DomiOS responde por ter a autorização dessa pessoa.",
            "Os dados que der têm de ser verdadeiros; um endereço de email que não controla impede-nos de responder e de recuperar o acesso.",
          ],
        },
        {
          id: "uso",
          heading: "4. Uso aceitável",
          paragraphs: ["Ao usar o DomiOS, compromete-se a não:"],
          bullets: [
            "extrair, copiar ou reproduzir o catálogo, as receitas ou os preços de forma automatizada, nem em parte substancial;",
            "contornar limites de pedidos, autenticação ou controlo de acesso;",
            "carregar conteúdo ilícito, de terceiros sem direito, ou dados pessoais de outras pessoas sem fundamento;",
            "usar o serviço para fins comerciais de revenda de dados, nem para construir um produto concorrente a partir do que aqui se lê;",
            "pôr em causa a disponibilidade do serviço para os outros.",
          ],
        },
        {
          id: "conteudo",
          heading: "5. O seu conteúdo",
          paragraphs: [
            "O que cria no DomiOS — receitas suas, fotografias, notas, listas — continua seu. Dá-nos apenas a licença, não exclusiva e revogável, de o guardar e mostrar dentro do serviço, para lhe prestar o serviço e às pessoas da sua casa no DomiOS.",
            "Essa licença termina quando apagar o conteúdo ou a conta, com o atraso técnico das cópias de segurança indicado na Política de privacidade.",
            "Não usamos o seu conteúdo para treinar modelos de inteligência artificial.",
          ],
        },
        {
          id: "terceiros",
          heading: "6. Marcas, conteúdo de terceiros e não afiliação",
          paragraphs: [
            "Os nomes e as marcas das cadeias de retalho, dos fabricantes e dos produtos pertencem aos seus titulares, e são usados apenas para identificar o artigo ou a loja de que se fala. O DomiOS e cada uma dessas marcas são independentes, e nenhuma patrocina nem aprova o DomiOS.",
            "Parte das receitas da aplicação foi adaptada de fontes públicas, com a fonte indicada em cada uma. O método está escrito pelo DomiOS; a atribuição da receita fica à vista.",
            "Se é titular de direitos sobre conteúdo que apareça no DomiOS, a página de Remoção de conteúdo diz como pedir a retirada, e nós respondemos.",
          ],
        },
        {
          id: "precos",
          heading: "7. Preços e informação nutricional",
          paragraphs: [
            "Os preços mostrados são indicativos, recolhidos em data anterior, e podem não corresponder ao preço na loja ou na caixa. Totais, poupanças e comparações podem incluir estimativas, e os preços por unidade são calculados por nós a partir da embalagem.",
            "A informação nutricional vem de fontes de terceiros ou da embalagem e pode conter erros. Nada no DomiOS substitui o rótulo do produto.",
            "O DomiOS não garante que um preço, uma promoção ou um valor nutricional estejam corretos ou atualizados, e não responde por decisões de compra tomadas com base neles.",
          ],
        },
        {
          id: "saude",
          heading: "8. Alergias, intolerâncias e saúde",
          paragraphs: [
            "Os avisos de alergénios e os cálculos nutricionais do DomiOS são auxiliares e podem falhar — por um ingrediente mal classificado, uma receita adaptada ou um rótulo que mudou.",
            "Quem tem alergia ou intolerância tem de confirmar sempre o rótulo do produto. O DomiOS não substitui conselho médico nem de nutrição, e não deve ser usado para decidir sobre uma condição de saúde.",
          ],
        },
        {
          id: "nivel-de-servico",
          heading: "9. Nível de serviço",
          paragraphs: [
            "O DomiOS é prestado no estado em que se encontra, sem garantia de disponibilidade, de integralidade dos dados ou de resposta num prazo determinado. É um serviço gratuito, que pode ser interrompido, alterado ou encerrado.",
            "Avisaremos com a antecedência que for possível antes de encerrar o serviço ou de apagar dados, e nessa altura entregamos uma cópia dos seus dados a quem a pedir.",
            "Esta cláusula descreve o serviço. Não limita direitos que a lei lhe confira de forma imperativa.",
          ],
        },
        {
          id: "responsabilidade",
          heading: "10. Responsabilidade",
          paragraphs: [
            "Respondemos por danos causados com dolo ou culpa grave, e por aquilo que a lei não permite excluir, incluindo os direitos dos consumidores e os danos à vida, à integridade física e à saúde.",
            "Fora disso, e na medida permitida pela lei, não respondemos por lucros cessantes, perda de dados que lhe fosse possível evitar com uma cópia própria, nem por danos indiretos resultantes do uso de um preço, de uma receita ou de um valor nutricional mostrado no serviço.",
          ],
        },
        {
          id: "suspensao",
          heading: "11. Suspensão e cessação",
          paragraphs: [
            "Pode pedir o apagamento da conta a qualquer momento, escrevendo para privacidade@domios.pt. Apagamos no prazo máximo de um mês, e confirmamos por email.",
            "Podemos suspender ou encerrar uma conta que use o serviço contra a secção 4, ou quando a lei o exija, avisando por email salvo se isso for impossível.",
          ],
        },
        {
          id: "alteracoes",
          heading: "12. Alterações a estes termos",
          paragraphs: [
            "Podemos alterar estes termos. As alterações relevantes são comunicadas por email ou na aplicação com, pelo menos, 15 dias de antecedência, e a data da última atualização fica no topo desta página.",
            "Se não concordar com a alteração, pode apagar a conta antes de ela produzir efeito.",
          ],
        },
        {
          id: "lei",
          heading: "13. Lei aplicável e resolução de litígios",
          paragraphs: [
            "Aplica-se a lei portuguesa. Sendo consumidor, mantém o direito de recorrer aos tribunais do seu domicílio e às entidades de resolução alternativa de litígios de consumo competentes em Portugal.",
            "Nada nestes termos afasta direitos imperativos do consumidor.",
          ],
        },
      ],
    },
    privacy: {
      slug: "privacidade",
      navLabel: "Política de privacidade",
      title: "Política de privacidade",
      lede: "Que dados tratamos, com que fundamento, por quanto tempo e quem mais lhes toca.",
      sections: [
        {
          id: "responsavel",
          heading: "1. Responsável pelo tratamento",
          paragraphs: [
            "O responsável pelo tratamento dos dados pessoais tratados no DomiOS é Virgílio Jorge José, NIF 287157172, com sede em Rua dos Colégios, 121, 1.º esquerdo, 3770-221 Oliveira do Bairro, Portugal.",
            "Contacto para assuntos de proteção de dados: privacidade@domios.pt. É o endereço único para estes pedidos, e é lido pelo responsável.",
            "Não há encarregado de proteção de dados designado, por não ser legalmente exigido nesta dimensão de tratamento.",
          ],
        },
        {
          id: "dados",
          heading: "2. Que dados tratamos",
          bullets: [
            "Conta: endereço de email, palavra-passe cifrada, língua, fotografia de perfil se a enviar, datas de criação e de último acesso.",
            "Casa: nome da casa, membros, convites enviados, papel de cada membro.",
            "Membros da casa: nome ou alcunha que escolher, e, se os indicar, dados de porção, preferências alimentares, alergias e intolerâncias.",
            "Comida: despensa, compras registadas, desperdício, receitas guardadas e criadas, ementas, planos de refeições e listas de compras.",
            "Preços: os preços que registar nas suas compras, ligados à loja e à data.",
            "Técnicos: registos de acesso à API, endereço IP, data e hora, agente do navegador, e registos de erro. Servem segurança e diagnóstico.",
            "Pedidos de acesso: nome, email e mensagem que escrever no formulário de pedido de acesso.",
          ],
        },
        {
          id: "finalidades",
          heading: "3. Finalidades e fundamento jurídico",
          bullets: [
            "Prestar o serviço (conta, casa, despensa, receitas, plano, listas, preços): execução do contrato, artigo 6.º, n.º 1, alínea b) do RGPD.",
            "Emails do serviço (confirmação de email, recuperação de palavra-passe, convites, avisos de alteração): execução do contrato.",
            "Alergias, intolerâncias e preferências alimentares de saúde: consentimento explícito e separado, artigo 9.º, n.º 2, alínea a).",
            "Segurança, prevenção de abuso e limites de pedidos: interesse legítimo, alínea f).",
            "Cumprimento de obrigações legais, incluindo responder a pedidos de titulares e a autoridades: alínea c).",
          ],
        },
        {
          id: "saude",
          heading: "4. Alergias e preferências alimentares",
          paragraphs: [
            "As alergias, as intolerâncias e as preferências alimentares que indicar são dados relativos à saúde. Por isso só são tratados com o seu consentimento explícito, pedido à parte e nunca embrulhado na aceitação dos termos.",
            "O consentimento é livre: sem ele, o DomiOS funciona e apenas não avisa sobre alergénios nem adapta sugestões. Pode retirá-lo a qualquer momento nas preferências do membro, e nessa altura os dados são apagados e os avisos deixam de aparecer. Retirar não afeta o tratamento feito antes.",
          ],
        },
        {
          id: "destinatarios",
          heading: "5. Quem mais toca nos dados",
          paragraphs: ["Não vendemos dados pessoais nem os usamos para publicidade. Os subcontratantes são estes, um a um:"],
          bullets: [
            "Resend (envio de email transacional): recebe o endereço de email do destinatário e o conteúdo da mensagem. Usado para confirmação de email, recuperação de palavra-passe e convites.",
            "Vercel (alojamento e entrega da aplicação web): trata endereços IP e metadados dos pedidos ao site, e serve os ficheiros da aplicação. Não recebe os dados da sua casa, que viajam noutra ligação.",
            "Alojamento dos servidores e da base de dados: não há fornecedor. Correm em equipamento do próprio responsável, em Portugal, e as cópias de segurança cifradas ficam no mesmo equipamento.",
            "Cloudflare (entrega e proteção do tráfego): trata endereços IP e metadados dos pedidos; não guarda respostas autenticadas.",
          ],
        },
        {
          id: "transferencias",
          heading: "6. Transferências para fora do Espaço Económico Europeu",
          paragraphs: [
            "Os dados do serviço são guardados na União Europeia. Alguns dos subcontratantes acima são empresas com sede fora do Espaço Económico Europeu e podem tratar dados a partir de países terceiros; nesses casos, a transferência assenta em cláusulas contratuais-tipo da Comissão Europeia e, quando aplicável, no Data Privacy Framework.",
            "Os detalhes de cada transferência podem ser pedidos para privacidade@domios.pt.",
          ],
        },
        {
          id: "conservacao",
          heading: "7. Quanto tempo guardamos",
          bullets: [
            "Conta e dados da casa: enquanto a conta existir.",
            "Após apagar a conta: apagados de imediato dos sistemas em produção, e das cópias de segurança no prazo de 90 dias.",
            "Registos técnicos de acesso e de erro: 12 meses.",
            "Pedidos de acesso ao serviço: 24 meses, ou menos se o pedido for recusado e não houver nada a esclarecer.",
            "Dados de alergias e preferências: apagados assim que retirar o consentimento, sem esperar pela conta.",
          ],
        },
        {
          id: "direitos",
          heading: "8. Os seus direitos",
          paragraphs: [
            "Tem direito de acesso, retificação, apagamento, limitação do tratamento, portabilidade e oposição, e o direito de retirar o consentimento quando o tratamento nele se baseie.",
            "Para exercer qualquer um destes direitos, escreva para privacidade@domios.pt. Respondemos no prazo de um mês, prorrogável por dois meses em pedidos complexos, caso em que o avisamos.",
            "O apagamento da conta e a cópia dos seus dados pedem-se pelo mesmo endereço, e são tratados nos mesmos prazos. Não há ainda um botão na app para os fazer sozinho.",
          ],
        },
        {
          id: "reclamacao",
          heading: "9. Reclamação",
          paragraphs: [
            "Se entender que o tratamento dos seus dados viola o RGPD, pode reclamar para a Comissão Nacional de Proteção de Dados (CNPD), em www.cnpd.pt, sem prejuízo de recorrer aos tribunais.",
          ],
        },
        {
          id: "seguranca",
          heading: "10. Segurança e violações de dados",
          paragraphs: [
            "Os dados são transmitidos por canal cifrado e guardados em servidores sob a nossa responsabilidade, com as palavras-passe guardadas apenas como resumo criptográfico e as cópias de segurança cifradas.",
            "Em caso de violação de dados pessoais que implique risco, notificamos a CNPD em 72 horas e informamos os titulares afetados quando o risco for elevado.",
          ],
        },
        {
          id: "automatizadas",
          heading: "11. Decisões automatizadas",
          paragraphs: [
            "O DomiOS sugere refeições, compras e alturas de comprar, com base nos seus dados. São sugestões: não produzem efeitos jurídicos nem afetam os seus direitos, e nunca é tomada uma decisão sobre si de forma exclusivamente automatizada na aceção do artigo 22.º do RGPD.",
          ],
        },
        {
          id: "menores",
          heading: "12. Menores",
          paragraphs: [
            "O serviço não se destina a menores de 16 anos, e não pedimos a idade. Se souber que um menor de 16 anos criou conta, escreva para privacidade@domios.pt e a conta é apagada.",
          ],
        },
        {
          id: "alteracoes",
          heading: "13. Alterações a esta política",
          paragraphs: [
            "Esta política pode mudar. A data da última atualização está no topo, e as alterações relevantes são comunicadas por email ou na aplicação antes de produzirem efeito.",
          ],
        },
      ],
    },
    cookies: {
      slug: "cookies",
      navLabel: "Cookies",
      title: "Política de cookies",
      lede: "O que o DomiOS guarda no seu dispositivo, e porque não há banner a pedir consentimento.",
      sections: [
        {
          id: "resumo",
          heading: "1. Em resumo",
          paragraphs: [
            "O DomiOS não usa cookies de publicidade, não tem analítica e não carrega rastreadores de terceiros. O que guarda no seu navegador é o estritamente necessário para o serviço funcionar, e por isso a lei não exige consentimento prévio para o guardar.",
            "Não há banner de cookies porque não há nada a consentir. Se um dia acrescentarmos analítica, ela só será ligada depois de a autorizar, e esta página passa a dizê-lo.",
          ],
        },
        {
          id: "lista",
          heading: "2. O que é guardado",
          bullets: [
            "Sessão: o token de acesso e o de renovação, para se manter autenticado entre páginas. Guardados no armazenamento local do navegador, apagados ao terminar a sessão.",
            "Língua: a língua que escolheu, para a app abrir na mesma língua. Fica até a mudar.",
            "Preferências de ecrã: a última lista aberta, filtros e secções recolhidas. Conveniências locais, que nunca saem do seu navegador.",
            "Proteção de tráfego: a Cloudflare pode guardar um identificador técnico para distinguir tráfego legítimo de abuso.",
          ],
        },
        {
          id: "terceiros",
          heading: "3. Terceiros",
          paragraphs: [
            "O site público e a aplicação não incluem botões de redes sociais, vídeos incorporados, mapas de terceiros nem tipos de letra carregados de fora: os tipos de letra são servidos pelo próprio domínio. Nenhum terceiro recebe informação sobre a sua visita por essa via.",
          ],
        },
        {
          id: "apagar",
          heading: "4. Como apagar",
          paragraphs: [
            "Terminar a sessão apaga os dados de sessão. Limpar os dados do sítio no seu navegador apaga tudo o que está acima, incluindo a língua e as preferências de ecrã; o serviço continua a funcionar, apenas esquece essas escolhas.",
          ],
        },
      ],
    },
    removal: {
      slug: "remocao-de-conteudo",
      navLabel: "Remoção de conteúdo",
      title: "Remoção de conteúdo",
      lede: "Como pedir a retirada de uma imagem, de um texto, de um preço ou de uma marca. Respondemos sempre.",
      sections: [
        {
          id: "quem",
          heading: "1. Para quem é esta página",
          paragraphs: [
            "Para quem seja titular de direitos sobre conteúdo que apareça no DomiOS, ou o represente: uma cadeia de retalho, um fabricante, um autor de receitas, um fotógrafo.",
            "Se o pedido é sobre os seus próprios dados pessoais, a via é outra e está na Política de privacidade. Se é sobre um erro num preço ou num produto, escreva para apoio@domios.pt; corrigimos sem necessidade de um pedido formal.",
          ],
        },
        {
          id: "como",
          heading: "2. Como pedir",
          paragraphs: ["Escreva para apoio@domios.pt e inclua:"],
          bullets: [
            "o endereço, o nome do artigo ou da receita, ou a imagem em causa, de forma a podermos identificá-la sem dúvidas;",
            "em que qualidade age, e que direito invoca;",
            "um contacto para resposta.",
          ],
        },
        {
          id: "prazos",
          heading: "3. O que acontece, e em quanto tempo",
          bullets: [
            "Acusamos a receção em 3 dias úteis.",
            "Decidimos e respondemos em 15 dias úteis a contar do pedido completo.",
            "Se o pedido for claro quanto à identificação do conteúdo, retiramo-lo logo ao acusar a receção, antes de discutir o mérito. Preferimos retirar primeiro e falar depois.",
            "Se o conteúdo tiver sido enviado por um utilizador, informamo-lo da retirada e do fundamento, sem lhe dar os seus dados de contacto.",
          ],
        },
        {
          id: "resultado",
          heading: "4. O que a retirada significa",
          paragraphs: [
            "O conteúdo deixa de ser mostrado no serviço. Quando a retirada é de uma imagem ou de um texto, o artigo ou a receita podem continuar, sem ela: um nome de produto e um preço são informação factual.",
            "Guardamos o registo do pedido e da decisão, para prova e para não reintroduzir o mesmo conteúdo. Esse registo contém o que nos escrever.",
          ],
        },
        {
          id: "contra",
          heading: "5. Se discordar da decisão",
          paragraphs: [
            "Pode responder ao mesmo email com fundamentos novos, que reapreciamos. Se continuarmos a discordar, nada do que fizermos aqui prejudica o recurso aos tribunais.",
          ],
        },
      ],
    },
    about: {
      slug: "sobre",
      navLabel: "Sobre o DomiOS",
      title: "Sobre o DomiOS",
      lede: "De onde veio, em que estado está, e o que pode esperar dele.",
      sections: [
        {
          id: "origem",
          heading: "Como começou",
          paragraphs: [
            "O DomiOS começou como uma ferramenta que fiz para a minha casa: saber o que havia na despensa, o que se ia cozinhar e quanto custava a semana. Está aberto a quem quiser usar, no estado em que se encontra, sem garantia de disponibilidade e sem compromisso de resposta num prazo determinado.",
            "Dizer isto é dar contexto, não limitar responsabilidade. A partir do momento em que há contas de pessoas de fora da minha casa, há deveres de responsável pelo tratamento, e eles estão na Política de privacidade e nos Termos de serviço, não aqui.",
          ],
        },
        {
          id: "dados",
          heading: "Onde estão os dados",
          paragraphs: [
            "Os dados são tratados e guardados em infraestrutura sob a minha responsabilidade, na União Europeia, com as exceções nomeadas uma a uma na Política de privacidade — o envio de email, o alojamento e as cópias de segurança.",
          ],
        },
        {
          id: "precos",
          heading: "Os números que vê",
          paragraphs: [
            "Os preços são indicativos, recolhidos em data anterior, e podem estar desatualizados ou diferir na caixa. Totais e poupanças podem incluir estimativas. Os valores nutricionais vêm de fontes de terceiros e da embalagem, e nada no DomiOS substitui o rótulo do produto nem conselho médico ou de nutrição.",
          ],
        },
        {
          id: "marcas",
          heading: "Marcas e conteúdo de terceiros",
          paragraphs: [
            "As marcas, os nomes e as imagens pertencem aos seus titulares, e o DomiOS é independente de todas as cadeias de retalho que nomeia. Para pedir a remoção de conteúdo, a página de Remoção de conteúdo diz como, e os pedidos são recebidos em apoio@domios.pt.",
          ],
        },
      ],
    },
  },
};

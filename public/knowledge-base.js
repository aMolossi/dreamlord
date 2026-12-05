(function (root, factory) {
  if (typeof module === "object" && module.exports)
    module.exports = factory(require("./data.js"));
  else root.DREAMLORD_KNOWLEDGE = factory(root.DREAMLORD_DATA);
})(typeof globalThis !== "undefined" ? globalThis : this, function (data) {
  const initial = [
    "tecnologia",
    "densidade",
    "composicao",
    "medidas",
    "boleto",
    "pagamentos",
    "entrega",
    "personalizacao",
  ];
  const entries = data.faq.map((entry, index) => ({
    id: initial[index],
    question: entry.question,
    answer: entry.answer,
    keywords: entry.keywords,
    phrases: [],
    source: "Regras e catálogo aprovados para a demonstração DreamLord.",
  }));
  entries.push(
    {
      id: "pix",
      question: "Qual é o desconto para pagar no Pix?",
      answer:
        "No Pix integral, a simulação aplica 5% de desconto sobre os produtos. O frete é confirmado separadamente. A entrada de 30% do boleto não recebe esse desconto.",
      keywords: "pix desconto cinco porcento vista transferência integral",
      phrases: ["desconto no pix", "pagar no pix", "valor a vista"],
      source: "Condição aprovada pelo usuário.",
    },
    {
      id: "credito",
      question: "Em quantas vezes posso passar no cartão?",
      answer:
        "Você pode escolher de 1 a 10 parcelas sem juros no cartão de crédito. O resumo apresenta o total e as parcelas antes de abrir o WhatsApp.",
      keywords:
        "cartão crédito parcelamento parcela dez vezes juros prestação dividir",
      phrases: ["dez vezes", "10 vezes", "sem juros", "passar no cartão"],
      source: "Condição aprovada pelo usuário.",
    },
    {
      id: "debito",
      question: "Como funciona o cartão de débito?",
      answer:
        "No débito, o orçamento usa o preço de catálogo, à vista. O desconto de 5% está reservado ao Pix integral.",
      keywords: "débito debito vista cartão pagar",
      phrases: ["cartão de débito", "no débito"],
      source: "Condição aprovada pelo usuário.",
    },
    {
      id: "entrada",
      question: "Qual é a entrada do boleto?",
      answer:
        "A entrada é de 30% do valor dos produtos, paga no Pix. O saldo é dividido em até 10 parcelas no boleto. A simulação separa entrada e saldo e faz o ajuste de centavos para fechar o total.",
      keywords: "entrada sinal trinta 30 boleto saldo restante pix",
      phrases: [
        "entrada do boleto",
        "trinta por cento",
        "30 por cento",
        "quanto de entrada",
      ],
      source: "Condição aprovada pelo usuário.",
    },
    {
      id: "frete",
      question: "A entrega é grátis?",
      answer:
        "O valor de frete depende do endereço e precisa de confirmação da equipe. Envie CEP, bairro, cidade e condições de acesso pelo WhatsApp para receber a orientação do seu caso.",
      keywords: "frete grátis gratuito taxa entrega cep bairro cidade custa",
      phrases: [
        "frete grátis",
        "frete gratuito",
        "entrega grátis",
        "taxa de entrega",
      ],
      source: "Frete permanece sujeito à confirmação no planejamento.",
    },
    {
      id: "prazo",
      question: "A entrega pode ser no mesmo dia?",
      answer:
        "A equipe confirma a disponibilidade do produto e o prazo para o seu endereço antes de fechar o pedido. Esta demonstração não define entrega imediata nem uma data garantida.",
      keywords:
        "prazo entrega hoje amanhã demora quando chega agendar disponibilidade estoque",
      phrases: ["mesmo dia", "entrega hoje", "quanto demora", "quando chega"],
      source: "Disponibilidade e prazo sujeitos à confirmação.",
    },
    {
      id: "base-bau",
      question: "Qual a diferença entre base simples e base baú?",
      answer:
        "A base simples serve de apoio para o colchão. A base baú acrescenta um compartimento interno com tampa de abertura. Na ficha, confira os itens incluídos e a medida escolhida. Nos kits, você pode selecionar base simples ou baú.",
      keywords:
        "base box baú bau simples abrir compartimento guardar armazenamento espaço",
      phrases: [
        "base baú",
        "base simples",
        "guardar coisas",
        "espaço para guardar",
      ],
      source: "Categorias e variantes do catálogo demonstrativo.",
    },
    {
      id: "cabeceria",
      question: "A cabeceira vem junto?",
      answer:
        "Nos conjuntos de colchão e base, a cabeceira é vendida separadamente. Os kits Quarto Essencial e Quarto Completo incluem a cabeceira. A ficha informa exatamente a composição de cada opção.",
      keywords:
        "cabeceira cabeceiras inclui junto acompanha separado kit conjunto",
      phrases: ["cabeceira vem junto", "inclui cabeceira", "com cabeceira"],
      source: "Composição dos produtos no catálogo.",
    },
    {
      id: "diva",
      question: "O que é o divã de pé de cama?",
      answer:
        "É o sofá compacto que fica ao pé da cama. No catálogo, ele também pode ser selecionado avulso. O Kit Quarto Completo inclui o divã indicado para a medida escolhida. Confira largura e itens incluídos antes de adicionar.",
      keywords: "divã diva recamier sofá sofazinho banco pé cama assento",
      phrases: ["pé de cama", "sofá pequeno", "banco da cama"],
      source: "Catálogo DreamLord.",
    },
    {
      id: "kits",
      question: "Quais peças vêm nos kits completos?",
      answer:
        "O Kit Quarto Essencial reúne colchão de molas ensacadas, base escolhida e cabeceira. O Kit Quarto Completo acrescenta o divã de pé de cama. Você escolhe a medida e o tipo de base antes de adicionar ao orçamento.",
      keywords:
        "kit kits completo essencial composição quarto colchão base cabeceira divã",
      phrases: ["kit completo", "quarto completo", "kit essencial"],
      source: "Composições demonstrativas do catálogo.",
    },
    {
      id: "precos",
      question: "Como vejo o preço do produto que escolhi?",
      answer:
        "Abra “Escolher opções”, selecione medida e, quando disponíveis, densidade e tipo de base. A ficha mostra o preço dessa combinação e o valor no Pix. Produtos avulsos e complementos com preços estimados são identificados como ilustrativos na ficha.",
      keywords:
        "preço preços valor valores custa custo orçamento cotação barato",
      phrases: ["quanto custa", "qual o valor", "quanto fica", "mais barato"],
      source: "Funcionamento do catálogo e origem dos preços.",
    },
    {
      id: "cores",
      question: "Posso pedir outra cor ou outro tecido?",
      answer:
        "As fichas mostram a cor do ambiente ilustrativo. Para outra cor, tecido ou acabamento, leve sua preferência ao atendente para ele verificar a disponibilidade antes de confirmar o pedido.",
      keywords:
        "cor cores tecido acabamento azul verde cinza areia marrom personalizado",
      phrases: ["outra cor", "outro tecido", "mudar a cor"],
      source: "Personalização sujeita à confirmação.",
    },
    {
      id: "montagem",
      question: "A montagem e a instalação estão incluídas?",
      answer:
        "A equipe precisa confirmar montagem, instalação da cabeceira, transporte até o quarto e eventuais custos para o seu endereço. Informe andar, elevador ou escadas ao pedir a proposta.",
      keywords:
        "montagem montar instalação instalar subir escada elevador apartamento andar içamento",
      phrases: [
        "montagem incluída",
        "subir escada",
        "tem elevador",
        "instalar cabeceira",
      ],
      handoff: true,
      source: "Serviço e acesso não precificados na demonstração.",
    },
    {
      id: "garantia",
      question: "Qual é o prazo de garantia?",
      answer:
        "O prazo e a cobertura precisam ser conferidos para o modelo e fabricante do produto. Vou levar essa dúvida ao atendente para confirmar a informação da sua escolha.",
      keywords: "garantia defeito cobertura assistência prazo fabricante",
      phrases: [
        "quantos anos de garantia",
        "prazo de garantia",
        "veio com defeito",
      ],
      handoff: true,
      source: "A demonstração não cadastra prazos de garantia.",
    },
    {
      id: "trocas",
      question: "Como peço troca ou devolução?",
      answer:
        "O atendente precisa verificar a compra, o produto e o motivo para orientar a solicitação de troca ou devolução. Envie sua dúvida pelo WhatsApp para conferir o procedimento aplicável.",
      keywords:
        "troca trocar devolução devolver arrependimento cancelar cancelamento reembolso",
      phrases: ["quero trocar", "quero devolver", "cancelar pedido"],
      handoff: true,
      source: "Procedimento comercial depende da operação real.",
    },
    {
      id: "saude",
      question: "Qual colchão é indicado para meu problema de saúde?",
      answer:
        "A escolha para uma condição de saúde exige orientação de um profissional de saúde e conferência das especificações do produto. O atendente pode esclarecer os materiais e a ficha técnica do modelo, sem prometer tratamento ou cura.",
      keywords:
        "dor coluna hérnia hernia disco problema saúde médico ortopédico cura alergia",
      phrases: [
        "dor nas costas",
        "hérnia de disco",
        "cura dor",
        "problema de coluna",
      ],
      handoff: true,
      source: "Limite do atendimento comercial.",
    },
    {
      id: "suporte-peso",
      question: "Qual peso o colchão suporta?",
      answer:
        "O suporte precisa ser confirmado na ficha técnica do modelo e do tamanho escolhidos. A densidade sozinha não permite definir esse limite. Vou encaminhar a pergunta ao atendente para verificar o produto.",
      keywords:
        "peso suporta suporte quilos kg capacidade pessoa limite pesado",
      phrases: [
        "quantos quilos",
        "quantos kg",
        "aguenta peso",
        "peso por pessoa",
      ],
      handoff: true,
      source: "Capacidades não cadastradas no catálogo demonstrativo.",
    },
    {
      id: "localizacao",
      question: "Onde fica a loja e qual é o horário?",
      answer:
        "A DreamLord é uma demonstração de catálogo. O endereço de loja física, o horário e as regiões de atendimento precisam ser definidos pela operação comercial. Você pode conversar com o contato de teste pelo WhatsApp.",
      keywords:
        "loja endereço localização horário abre fecha domingo sábado visitar telefone contato",
      phrases: ["onde fica", "qual horário", "loja física", "abre domingo"],
      handoff: true,
      source: "Marca fictícia, sem endereço comercial cadastrado.",
    },
    {
      id: "resumo",
      question: "O que acontece quando envio meu orçamento?",
      answer:
        "O WhatsApp abre com o resumo dos itens, variantes, pagamento e endereço que você informou. Você revisa e confirma o envio. A equipe confere frete, prazo e disponibilidade antes de combinar a contratação.",
      keywords:
        "resumo enviar envio whatsapp mensagem pedido orçamento finalizar comprar",
      phrases: ["como comprar", "finalizar pedido", "enviar orçamento"],
      source: "Fluxo implementado no site.",
    },
    {
      id: "privacidade",
      question: "Minhas mensagens e meu endereço ficam salvos?",
      answer:
        "O atendimento e o chat ficam na memória desta página e são descartados ao recarregar ou fechar a aba. O texto só é encaminhado quando você escolhe abrir o WhatsApp. O armazenamento local guarda apenas sua preferência de cookies. Você encontra a política de privacidade no rodapé.",
      keywords:
        "privacidade dados salvar salvos histórico endereço cookies consentimento lgpd apagar",
      phrases: ["ficam salvos", "meus dados", "política de privacidade"],
      source: "Comportamento do site e política de privacidade.",
    },
    {
      id: "boleto-restricao",
      question: "O boleto exige análise de crédito?",
      answer:
        "A condição demonstrada é boleto sem análise de crédito, com entrada de 30% no Pix e saldo em até 10 parcelas. O atendente confirma as condições da proposta. O site prepara o orçamento e não emite nem aprova financiamento.",
      keywords:
        "boleto análise credito negativado restrição spc serasa nome sujo",
      phrases: [
        "nome sujo",
        "sem análise",
        "análise de crédito",
        "consulta serasa",
      ],
      source: "Condição solicitada pelo usuário, em demonstração.",
    },
  );
  return { version: "2026-12-04.1", entries };
});

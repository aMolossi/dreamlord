(function (root, factory) {
  const data = factory();
  if (typeof module === "object" && module.exports) module.exports = data;
  else root.DREAMLORD_DATA = data;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const sizes = {
    Solteiro: "0,88 × 1,88 m",
    Casal: "1,38 × 1,88 m",
    Queen: "1,58 × 1,98 m",
    King: "1,93 × 2,03 m",
  };
  function variants(prices, extra = {}) {
    return Object.entries(prices).map(([size, price]) => ({
      id: size.toLowerCase(),
      size,
      measure: sizes[size] || size,
      price,
      ...extra,
    }));
  }
  const categories = [
    "Todos",
    "Conjuntos",
    "Colchões",
    "Bases",
    "Cabeceiras",
    "Complementos",
    "Kits completos",
  ];
  const colors = ["Cinza", "Areia", "Azul", "Marrom", "Verde"];
  const products = [
    {
      id: "royal-pocket",
      name: "Royal Pocket",
      category: "Conjuntos",
      technology: "Molas ensacadas",
      image: "colchao",
      tag: "Molas ensacadas",
      description: "Colchão de molas ensacadas com base box simples.",
      includes:
        "Colchão + base box simples. Cabeceira e acessórios vendidos separadamente.",
      variants: variants({ Casal: 99900, Queen: 129900, King: 189999 }),
      colors: ["Cinza"],
      source: "Conjuntos de referência nas imagens 03, 02 e 09.",
    },
    {
      id: "essencial-d28",
      name: "Essencial D28",
      category: "Conjuntos",
      technology: "Espuma",
      density: "D28",
      image: "verde",
      tag: "Espuma D28",
      description: "Colchão de espuma D28 e base para começar seu quarto.",
      includes:
        "Colchão D28 + base box simples. Cabeceira vendida separadamente.",
      variants: variants({ Casal: 95000, Queen: 105000 }),
      colors: ["Verde"],
      source: "Conjuntos de referência nas imagens 13 e 04.",
    },
    {
      id: "equilibrio-d33",
      name: "Equilíbrio D33",
      category: "Conjuntos",
      technology: "Espuma",
      density: "D33",
      image: "colchao",
      tag: "Espuma D33",
      description:
        "Conjunto de espuma D33, com colchão e base na mesma escolha.",
      includes:
        "Colchão D33 + base box simples. Cabeceira vendida separadamente.",
      variants: variants({ Casal: 125000, Queen: 145000 }),
      colors: ["Cinza"],
      source: "Conjuntos de referência nas imagens 17 e 14.",
    },
    {
      id: "pleno-d45",
      name: "Pleno D45",
      category: "Conjuntos",
      technology: "Espuma",
      density: "D45",
      image: "kit-azul",
      tag: "Espuma D45",
      description: "Colchão D45 com base, em casal, queen ou king.",
      includes:
        "Colchão D45 + base box simples. Cabeceira e divã vendidos separadamente.",
      variants: variants({ Casal: 145000, Queen: 159900, King: 199900 }),
      colors: ["Azul"],
      source: "Conjuntos de referência nas imagens 15, 23 e 16.",
    },
    {
      id: "colchao-pocket",
      name: "Colchão Pocket",
      category: "Colchões",
      technology: "Molas ensacadas",
      image: "colchao",
      tag: "Colchão avulso",
      description: "Molas ensacadas para combinar com sua própria base.",
      includes: "Somente o colchão. Base e cabeceira não estão incluídas.",
      variants: variants({
        Solteiro: 69900,
        Casal: 89900,
        Queen: 109900,
        King: 149900,
      }),
      colors: ["Cinza"],
      illustrative: true,
      source:
        "Preço avulso ilustrativo, estimado a partir dos conjuntos de molas fornecidos.",
    },
    {
      id: "colchao-espuma",
      name: "Colchão Espuma",
      category: "Colchões",
      technology: "Espuma",
      image: "verde",
      tag: "D28 · D33 · D45",
      description: "Escolha a medida e a densidade para o seu orçamento.",
      includes:
        "Somente o colchão, na densidade escolhida. Base e cabeceira não incluídas.",
      variants: [
        ...variants(
          { Solteiro: 39900, Casal: 59900, Queen: 69900 },
          { density: "D28" },
        ),
        ...variants(
          { Solteiro: 49900, Casal: 74900, Queen: 84900 },
          { density: "D33" },
        ),
        ...variants(
          { Casal: 89900, Queen: 109900, King: 129900 },
          { density: "D45" },
        ),
      ].map((v) => ({ ...v, id: v.id + "-" + v.density.toLowerCase() })),
      colors: ["Verde"],
      illustrative: true,
      source:
        "Valores avulsos ilustrativos. As referências fornecem preços dos conjuntos, sem separação do colchão.",
    },
    {
      id: "base-simples",
      name: "Base Box Simples",
      category: "Bases",
      image: "colchao",
      tag: "Base avulsa",
      description: "A estrutura para combinar com o seu colchão.",
      includes:
        "Somente a base box simples. Colchão e cabeceira não incluídos.",
      variants: variants({
        Solteiro: 34900,
        Casal: 49900,
        Queen: 59900,
        King: 79900,
      }),
      colors: ["Cinza"],
      illustrative: true,
      source:
        "Valores avulsos de demonstração. Referência visual de bases fornecida.",
    },
    {
      id: "base-bau",
      name: "Base Baú",
      category: "Bases",
      image: "bau",
      tag: "Mais espaço no quarto",
      description: "Espaço interno e abertura para organizar a rotina.",
      includes: "Somente a base baú. Colchão e cabeceira não incluídos.",
      variants: variants({
        Solteiro: 59900,
        Casal: 84900,
        Queen: 99900,
        King: 129900,
      }),
      colors: ["Areia"],
      illustrative: true,
      source: "Valores de demonstração. Base aberta baseada na imagem 42.",
    },
    {
      id: "cabeceria-painel",
      name: "Cabeceira Painel",
      category: "Cabeceiras",
      image: "colchao",
      tag: "Painéis verticais",
      description: "Linhas verticais e acabamento estofado para a sua cama.",
      includes:
        "Somente a cabeceira. Confirmar dimensões totais e instalação no atendimento.",
      variants: variants({
        Solteiro: 24900,
        Casal: 34900,
        Queen: 44900,
        King: 54900,
      }),
      colors: ["Cinza"],
      illustrative: true,
      source:
        "Preços ilustrativos para a demonstração. Desenho baseado na imagem 39.",
    },
    {
      id: "cabeceria-capitone",
      name: "Cabeceira Capitonê",
      category: "Cabeceiras",
      image: "verde",
      tag: "Acabamento estofado",
      description: "Textura capitonada para dar personalidade ao quarto.",
      includes:
        "Somente a cabeceira. Confirmar dimensões totais e instalação no atendimento.",
      variants: variants({
        Solteiro: 29900,
        Casal: 39900,
        Queen: 49900,
        King: 64900,
      }),
      colors: ["Verde"],
      illustrative: true,
      source: "Valores de demonstração. Cabeceira baseada na imagem 30.",
    },
    {
      id: "bau-pe",
      name: "Baú de Pé de Cama",
      category: "Complementos",
      image: "hero",
      tag: "Complemento avulso",
      description: "Apoio estofado com espaço para guardar suas peças.",
      includes:
        "Somente o baú de pé de cama. A foto apresenta o ambiente completo.",
      variants: [
        {
          id: "120",
          size: "120 cm",
          measure: "120 cm de largura",
          price: 59900,
        },
        {
          id: "140",
          size: "140 cm",
          measure: "140 cm de largura",
          price: 69900,
        },
      ],
      colors: ["Marrom"],
      illustrative: true,
      source: "Valores demonstrativos. Foto de ambiente baseada na imagem 34.",
    },
    {
      id: "diva",
      name: "Divã de Pé de Cama",
      category: "Complementos",
      image: "kit-azul",
      tag: "Complemento avulso",
      description: "Um sofá compacto para completar o pé da sua cama.",
      includes:
        "Somente o divã/sofá de pé de cama. Cama e cabeceira não incluídas.",
      variants: [
        {
          id: "140",
          size: "140 cm",
          measure: "140 cm de largura",
          price: 69900,
        },
        {
          id: "160",
          size: "160 cm",
          measure: "160 cm de largura",
          price: 79900,
        },
      ],
      colors: ["Azul"],
      illustrative: true,
      source: "Valores demonstrativos. Divã baseado na imagem 43.",
    },
    {
      id: "kit-cama",
      name: "Kit Quarto Essencial",
      category: "Kits completos",
      technology: "Molas ensacadas",
      image: "hero",
      tag: "Colchão + base + cabeceira",
      description: "As três peças principais em uma composição coordenada.",
      includes:
        "Colchão de molas ensacadas + base escolhida + cabeceira capitonada. Poltrona e banco da foto não incluídos.",
      variants: ["Simples", "Baú"].flatMap((base) =>
        variants(
          {
            Casal: 139800 + (base === "Baú" ? 35000 : 0),
            Queen: 179800 + (base === "Baú" ? 40000 : 0),
            King: 254899 + (base === "Baú" ? 50000 : 0),
          },
          { base },
        ).map((v) => ({
          ...v,
          id: v.id + "-" + (base === "Baú" ? "bau" : "simples"),
        })),
      ),
      colors: ["Marrom"],
      illustrative: true,
      source:
        "Soma demonstrativa de conjunto com base e cabeceira. A base de preço do conjunto vem das referências de molas.",
    },
    {
      id: "kit-completo",
      name: "Kit Quarto Completo",
      category: "Kits completos",
      technology: "Molas ensacadas",
      image: "kit-azul",
      tag: "Com sofá de pé de cama",
      description: "Colchão, base, cabeceira e divã combinados no seu quarto.",
      includes:
        "Colchão de molas ensacadas + base escolhida + cabeceira capitonada + divã de 140 cm (casal/queen) ou 160 cm (king).",
      variants: ["Simples", "Baú"].flatMap((base) =>
        variants(
          {
            Casal: 209700 + (base === "Baú" ? 35000 : 0),
            Queen: 249700 + (base === "Baú" ? 40000 : 0),
            King: 334799 + (base === "Baú" ? 50000 : 0),
          },
          { base },
        ).map((v) => ({
          ...v,
          id: v.id + "-" + (base === "Baú" ? "bau" : "simples"),
        })),
      ),
      colors: ["Azul"],
      illustrative: true,
      source:
        "Composição demonstrativa. Complementos usam valores estimados para este protótipo.",
    },
  ];
  const faq = [
    {
      question: "Qual a diferença entre molas ensacadas e espuma?",
      answer:
        "Molas ensacadas trabalham em unidades individuais. Nos modelos de espuma, a composição e a densidade fazem parte da escolha. Conte à equipe sua preferência de conforto e confirme a ficha técnica do modelo antes de comprar.",
      keywords:
        "molas ensacadas pocket espuma diferença casal movimento firme macio",
    },
    {
      question: "Como escolho a densidade do colchão?",
      answer:
        "A densidade indica a quantidade de material por volume, e não define sozinha o conforto ou o suporte. Escolha D28, D33 ou D45 no catálogo e peça orientação para confirmar a adequação do modelo ao uso e a ficha do fabricante.",
      keywords: "densidade d28 d33 d45 peso suporte coluna saúde ortopédico",
    },
    {
      question: "O que vem em cada conjunto?",
      answer:
        "Cada ficha informa os itens incluídos. Os conjuntos têm colchão e base. Os kits adicionam cabeceira e, no Quarto Completo, o divã. Fotos de ambiente podem mostrar peças vendidas separadamente.",
      keywords:
        "kit conjunto inclui acompanha cabeceira base colchão divã sofá",
    },
    {
      question: "Quais são as medidas disponíveis?",
      answer:
        "O catálogo demonstra solteiro de 0,88 × 1,88 m, casal de 1,38 × 1,88 m, queen de 1,58 × 1,98 m e king de 1,93 × 2,03 m, conforme as variantes de cada produto. Confira também o espaço do quarto e o acesso para a entrega.",
      keywords:
        "medida medidas dimensões tamanho solteiro casal queen king espaço largura comprimento",
    },
    {
      question: "Como funciona o pagamento no boleto?",
      answer:
        "Nesta demonstração, você escolhe 30% de entrada no Pix e o saldo em até 10 parcelas no boleto, sem análise de crédito na condição apresentada. O desconto de 5% do Pix integral não se aplica à entrada. A proposta e as condições finais são confirmadas com o atendente.",
      keywords:
        "boleto entrada trinta 30 saldo análise crédito nome negativado restrição",
    },
    {
      question: "Posso parcelar no cartão ou pagar com Pix?",
      answer:
        "Sim. O cartão de crédito permite escolher de 1 a 10 parcelas sem juros. No Pix integral, a simulação aplica 5% de desconto sobre os produtos. Débito usa o preço de catálogo.",
      keywords:
        "cartão cartao parcelas parcelamento pix desconto débito dinheiro pagamento juros",
    },
    {
      question: "Quanto custa o frete e quando chega?",
      answer:
        "Informe o endereço no atendimento. A equipe confirma a região atendida, o frete, o prazo e as condições de acesso antes de fechar o pedido. O valor de frete não está incluído na simulação.",
      keywords:
        "frete entrega endereço cep bairro cidade prazo chega escada elevador montagem instalação",
    },
    {
      question: "Posso pedir outra cor ou tirar dúvidas antes?",
      answer:
        "As cores apresentadas nas fichas acompanham as imagens demonstrativas. Se você quer outra cor, medida, tecido ou composição, use “Tenho uma dúvida” para levar sua solicitação ao atendente junto do produto selecionado.",
      keywords:
        "cor tecido acabamento personalizar personalizado dúvida dúvidas garantia troca devolução",
    },
  ];
  return { categories, products, faq, colors, whatsapp: "" };
});

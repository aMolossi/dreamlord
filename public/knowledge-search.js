(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DREAMLORD_SEARCH = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const normalize = (text) =>
    String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/d\s*[- ]\s*(28|33|45)/g, "d$1")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  const stops = new Set(
    "a o as os uma um de do da das dos em no na nos nas para por e ou que qual quais como quanto quando com se meu minha meus minhas eu voce voces vcs pode posso vai sao tem ter muito mais precisa preciso quero queria gostaria saber isso esse essa esta este fica fazer ser sera estou boa bom dia tarde noite ola oi obrigado obrigada favor consegue conseguir".split(
      " ",
    ),
  );
  const synonyms = {
    preco: [
      "precos",
      "valor",
      "valores",
      "custa",
      "custam",
      "custar",
      "custo",
      "cotacao",
    ],
    parcela: [
      "parcelas",
      "parcelar",
      "parcelam",
      "parcelamento",
      "parcelado",
      "dividir",
      "dividem",
      "prestacao",
      "prestacoes",
      "vezes",
    ],
    cartao: ["cartoes"],
    boleto: ["boletos", "carne", "carnes"],
    entrega: ["entregar", "entregam", "entregue", "transportar", "transporte"],
    prazo: ["demora", "demorar", "chega", "chegar", "dias"],
    frete: ["taxa"],
    desconto: ["descontos", "abatimento"],
    gratis: ["gratuito", "gratuita"],
    entrada: ["sinal"],
    densidade: ["densidades"],
    medida: ["medidas", "dimensao", "dimensoes", "tamanho", "tamanhos"],
    colchao: ["colchoes"],
    mola: ["molas", "pocket", "ensacadas", "ensacada"],
    base: ["bases", "box"],
    bau: ["baus"],
    cabeceira: ["cabeceiras"],
    diva: ["divas", "recamier", "sofa", "sofazinho"],
    cor: ["cores", "coloracao"],
    kit: ["kits", "conjunto", "conjuntos"],
    garantia: ["garantias"],
    troca: ["trocar", "trocas"],
    devolucao: ["devolver", "devolucoes"],
    peso: ["quilos", "quilo", "kg", "aguenta", "suporta"],
    localizacao: ["local", "localidade"],
    saude: ["medico", "medica", "doenca"],
  };
  const vocabulary = new Map();
  for (const [key, words] of Object.entries(synonyms))
    for (const word of words) vocabulary.set(word, key);
  function tokens(text) {
    return [
      ...new Set(
        normalize(text)
          .split(" ")
          .filter((word) => word.length > 1 && !stops.has(word))
          .map((word) => vocabulary.get(word) || word),
      ),
    ];
  }
  function create(entries) {
    const records = entries.map((entry) => ({
      entry,
      tokens: new Set(tokens(entry.question + " " + entry.keywords)),
      phrases: entry.phrases.map(normalize),
    }));
    const byId = new Map(entries.map((entry) => [entry.id, entry]));
    const frequency = new Map();
    for (const record of records)
      for (const word of record.tokens)
        frequency.set(word, (frequency.get(word) || 0) + 1);
    const explicit = [
      [/dor|hernia|cura|problema.*coluna|alergia|ortopedic/, "saude"],
      [/garantia|defeito/, "garantia"],
      [/troca|devol|reembolso|cancel/, "trocas"],
      [/quantos.*(?:kg|quilos)|aguenta|suporta|limite.*peso/, "suporte-peso"],
      [/nome sujo|negativad|serasa|spc|analise.*credito/, "boleto-restricao"],
      [/entrada|sinal|trinta|30\s*(?:por cento|%)/, "entrada"],
      [/\bpix\b/, "pix"],
      [/\bdebito\b/, "debito"],
      [/\bfrete\b.*(?:gratis|gratuit)|entrega.*(?:gratis|gratuit)/, "frete"],
      [/mesmo dia|entrega hoje|prazo|quando chega|quanto demora/, "prazo"],
      [/onde fica|horario|loja fisica|abre.*(?:domingo|sabado)/, "localizacao"],
      [/dados|privacidade|cookie|salv[oa]|lgpd/, "privacidade"],
    ];
    function search(question, context = {}) {
      const normalized = normalize(question);
      const query = tokens(question);
      if (!query.length) return { kind: "none", matches: [] };
      const exact = entries.find(
        (entry) => normalize(entry.question) === normalized,
      );
      if (exact) return { kind: "match", matches: [exact] };


      const methods = ["pix", "boleto", "cartao", "debito"].filter((word) =>
        query.includes(word),
      );
      if (
        /geladeira|fogao|televisao|bicicleta|celular|aluguel|automovel/.test(
          normalized,
        )
      )
        return { kind: "none", matches: [] };
      for (const [pattern, id] of explicit) {
        if (methods.length > 1 && ["pix", "debito"].includes(id)) continue;
        if (pattern.test(normalized))
          return { kind: "match", matches: [byId.get(id)] };
      }
      if (methods.length > 1)
        return {
          kind: "suggestions",
          matches: methods.map((method) =>
            byId.get(
              {
                pix: "pix",
                boleto: "boleto",
                cartao: "credito",
                debito: "debito",
              }[method],
            ),
          ),
        };
      if (query.includes("boleto"))
        return { kind: "match", matches: [byId.get("boleto")] };
      if (/\bcartao\b|\bcredito\b/.test(normalized))
        return { kind: "match", matches: [byId.get("credito")] };
      if (/parcel|prestac|dividir/.test(normalized))
        return {
          kind: "suggestions",
          matches: [byId.get("credito"), byId.get("boleto")],
        };
      if (/\bpreco\b|\bvalor\b|quanto custa|quanto fica/.test(normalized))
        return { kind: "match", matches: [byId.get("precos")] };
      if (/densidade|\bd(?:28|33|45)\b/.test(normalized))
        return { kind: "match", matches: [byId.get("densidade")] };
      if (/diva|recamier|sofazinho|pe de cama/.test(normalized))
        return { kind: "match", matches: [byId.get("diva")] };
      if (/ba[uú]|base simples|guardar coisas/.test(normalized))
        return { kind: "match", matches: [byId.get("base-bau")] };
      if (
        /medida|tamanho|dimens|\bqueen\b|\bking\b|\bsolteiro\b/.test(normalized)
      )
        return { kind: "match", matches: [byId.get("medidas")] };
      const ranked = records
        .map((record) => {
          const overlaps = query.filter((word) => record.tokens.has(word));
          const phrase = record.phrases.some(
            (value) => value && normalized.includes(value),
          );
          let score = overlaps.reduce(
            (sum, word) =>
              sum +
              1 +
              Math.log((records.length + 1) / ((frequency.get(word) || 0) + 1)),
            0,
          );
          if (phrase) score += 6;
          if (context.lastTopic === record.entry.id && overlaps.length)
            score += 1.2;
          return {
            entry: record.entry,
            score,
            overlaps: overlaps.length,
            phrase,
          };
        })
        .filter(
          (match) =>
            match.score >= 3 &&
            (match.overlaps >= 2 || match.phrase || match.score >= 3.5),
        )
        .sort((a, b) => b.score - a.score);
      if (!ranked.length) return { kind: "none", matches: [] };
      const best = ranked[0];
      const covered = best.overlaps / query.length;
      if (!best.phrase && best.overlaps === 1 && query.length > 1)
        return { kind: "none", matches: [] };
      if (!best.phrase && covered < 0.4) return { kind: "none", matches: [] };
      const ambiguous = ranked[1] && best.score - ranked[1].score < 1.8;
      return {
        kind: ambiguous ? "suggestions" : "match",
        matches: ranked.slice(0, ambiguous ? 3 : 1).map((match) => match.entry),
      };
    }
    return { search };
  }
  return { create, normalize, tokens };
});

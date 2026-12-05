const { test } = require("node:test");
const assert = require("node:assert/strict");
const knowledge = require("../public/knowledge-base.js");
const search = require("../public/knowledge-search.js").create(
  knowledge.entries,
);
const commerce = require("../public/commerce.js");

test("cada pergunta da base recupera a própria resposta escrita", () => {
  const ids = knowledge.entries.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const entry of knowledge.entries) {
    assert.ok(entry.answer && entry.source);
    const result = search.search(entry.question);
    assert.equal(result.kind, "match", entry.question);
    assert.equal(result.matches[0].id, entry.id, entry.question);
  }
});
test("intenções e sinônimos recuperam pagamentos e produtos", () => {
  for (const [question, id] of [
    ["rola desconto no pix?", "pix"],
    ["da pra passar em dez vezes no cartão?", "credito"],
    ["aceitam carne?", "boleto"],
    ["quanto de sinal eu preciso?", "entrada"],
    ["d-33 ou d-45?", "densidade"],
    ["tem onde guardar coisas na cama?", "base-bau"],
    ["como é esse recamier?", "diva"],
    ["qual tamanho king?", "medidas"],
    ["a entrega é gratuita?", "frete"],
    ["chega no mesmo dia?", "prazo"],
    ["pode comprar com nome sujo?", "boleto-restricao"],
  ]) {
    const result = search.search(question);
    assert.equal(result.kind, "match", question);
    assert.equal(result.matches[0].id, id, question);
  }
});
test("pergunta ambígua pede confirmação e assunto fora da base encaminha", () => {
  assert.equal(search.search("parcelam?").kind, "suggestions");
  assert.equal(search.search("pix ou boleto?").kind, "suggestions");
  for (const query of [
    "vocês consertam geladeira?",
    "quero alugar uma bicicleta",
    "por que o céu é azul?",
  ]) {
    assert.equal(search.search(query).kind, "none", query);
  }
});
test("informações comerciais não confirmadas chegam ao atendente", () => {
  for (const query of [
    "qual a garantia?",
    "esse colchão cura dor nas costas?",
    "suporta quantos kg?",
  ]) {
    const result = search.search(query);
    assert.equal(result.kind, "match");
    assert.equal(result.matches[0].handoff, true);
  }
});
test("resumo da conversa acompanha o pedido no WhatsApp", () => {
  const message = commerce.leadMessage(
    [],
    null,
    {},
    "",
    "Interesse\nBase Baú\nDúvida\nQual o prazo para meu bairro?",
  );
  assert.match(message, /Resumo do atendimento/);
  assert.match(message, /Base Baú/);
  assert.match(message, /prazo para meu bairro/);
});

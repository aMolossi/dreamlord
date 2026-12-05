const { test } = require("node:test");
const assert = require("node:assert/strict");
const commerce = require("../public/commerce.js");
const data = require("../public/data.js");

test("Pix aplica 5% em centavos e não cria parcelas", () => {
  const plan = commerce.payment(129900, "pix", 10);
  assert.equal(plan.discount, 6495);
  assert.equal(plan.final, 123405);
  assert.deepEqual(plan.parts, [123405]);
});
test("crédito fecha os centavos em qualquer número permitido de parcelas", () => {
  for (let count = 1; count <= 10; count++) {
    const plan = commerce.payment(189999, "credit", count);
    assert.equal(
      plan.parts.reduce((a, b) => a + b, 0),
      189999,
    );
    assert.equal(plan.parts.length, count);
    assert.equal(plan.discount, 0);
    assert.equal(plan.entry, 0);
    assert.ok(Math.max(...plan.parts) - Math.min(...plan.parts) <= 1);
  }
  assert.throws(() => commerce.payment(100, "credit", 11));
  assert.throws(() => commerce.payment(100, "credit", 0));
});
test("boleto separa entrada de 30% e saldo sem aplicar desconto Pix", () => {
  const plan = commerce.payment(189999, "boleto", 10);
  assert.equal(plan.entry, 57000);
  assert.equal(plan.balance, 132999);
  assert.equal(plan.discount, 0);
  assert.equal(plan.entry + plan.parts.reduce((a, b) => a + b, 0), 189999);
  assert.match(commerce.paymentText(plan), /9x.*1x/);
});
test("catálogo tem preços inteiros, variantes únicas e composições explícitas", () => {
  assert.equal(
    new Set(data.products.map((p) => p.id)).size,
    data.products.length,
  );
  for (const product of data.products) {
    assert.ok(product.includes);
    assert.ok(product.source);
    assert.equal(
      new Set(product.variants.map((v) => v.id)).size,
      product.variants.length,
    );
    for (const variant of product.variants) {
      assert.ok(Number.isSafeInteger(variant.price) && variant.price > 0);
      assert.ok(variant.measure);
    }
  }
});
test("mensagem preserva composição, cor, parcelas e endereço sem concluir venda", () => {
  const line = {
    productId: "teste",
    variantId: "queen",
    name: "Kit",
    quantity: 2,
    price: 100001,
    measure: "1,58 × 1,98 m",
    color: "Azul",
    includes: "Colchão + base",
    note: "Sem cabeceira",
  };
  const address = {
    name: "Pessoa",
    street: "Rua A",
    number: "10",
    neighborhood: "Centro",
    city: "Cuiabá",
    state: "MT",
    cep: "78000-000",
  };
  const message = commerce.leadMessage(
    [line],
    commerce.payment(200002, "boleto", 10),
    address,
  );
  for (const text of [
    "2 × Kit",
    "teste/queen",
    "Azul",
    "Colchão + base",
    "entrada",
    "Rua A, 10",
    "78000-000",
    "sem pagamento realizado",
  ])
    assert.ok(message.includes(text), text);
});

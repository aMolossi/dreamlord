(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DREAMLORD_COMMERCE = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function money(value) {
    return (value / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }
  function payment(total, method, count = 1) {
    if (!Number.isSafeInteger(total) || total < 0)
      throw Error("Confira o valor da proposta.");
    if (!["pix", "credit", "debit", "boleto"].includes(method))
      throw Error("Escolha o meio de pagamento.");
    if (!Number.isInteger(count) || count < 1 || count > 10)
      throw Error("Escolha de 1 a 10 parcelas.");
    const discount = method === "pix" ? Math.round((total * 5) / 100) : 0;
    const entry = method === "boleto" ? Math.round((total * 30) / 100) : 0;
    const final = total - discount;
    const balance = final - entry;
    const installments = ["credit", "boleto"].includes(method) ? count : 1;
    const portion = Math.floor(balance / installments);
    const remainder = balance % installments;
    const parts = Array.from(
      { length: installments },
      (_, i) => portion + (i < remainder ? 1 : 0),
    );
    return {
      total,
      discount,
      final,
      entry,
      balance,
      parts,
      method,
      count: installments,
    };
  }
  function paymentText(plan) {
    const title = {
      pix: "Pix com 5% de desconto",
      credit: "Cartão de crédito",
      debit: "Cartão de débito",
      boleto: "Boleto",
    }[plan.method];
    if (plan.method === "pix")
      return (
        title +
        " — " +
        money(plan.final) +
        " (economia de " +
        money(plan.discount) +
        ")"
      );
    if (plan.method === "debit")
      return title + " — " + money(plan.final) + " à vista";
    const first = plan.parts[0],
      last = plan.parts.at(-1);
    let division = plan.count + "x de " + money(first);
    if (first !== last) {
      const larger = plan.parts.filter((value) => value === first).length;
      division =
        larger +
        "x de " +
        money(first) +
        " + " +
        (plan.count - larger) +
        "x de " +
        money(last);
    }
    if (plan.method === "credit")
      return (
        title + " — " + division + " sem juros. Total " + money(plan.final)
      );
    return (
      "Boleto — entrada de " +
      money(plan.entry) +
      " no Pix + saldo de " +
      money(plan.balance) +
      " em " +
      division +
      ". Total " +
      money(plan.final)
    );
  }
  function cartTotal(lines) {
    return lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  }
  function lineText(line) {
    return (
      line.quantity +
      " × " +
      line.name +
      " — " +
      line.measure +
      (line.density ? " · " + line.density : "") +
      (line.base ? " · base " + line.base.toLowerCase() : "") +
      " · " +
      line.color +
      "\nCódigo " +
      line.productId +
      "/" +
      line.variantId +
      "\nInclui " +
      line.includes +
      "\nSubtotal " +
      money(line.price * line.quantity) +
      (line.note ? "\nObservação " + line.note : "")
    );
  }
  function leadMessage(lines, plan, address, question = "", conversation = "") {
    const content = ["Olá! Vim pelo catálogo DreamLord."];
    content.push(
      question
        ? "Gostaria de tirar uma dúvida."
        : "Gostaria de confirmar esta proposta.",
    );
    if (lines.length) content.push(lines.map(lineText).join("\n\n"));
    if (plan) content.push("Pagamento\n" + paymentText(plan));
    if (address?.name) content.push("Cliente\n" + address.name);
    if (address?.street) {
      content.push(
        "Entrega\n" +
          address.street +
          ", " +
          address.number +
          (address.complement ? " · " + address.complement : "") +
          "\n" +
          address.neighborhood +
          " · " +
          address.city +
          "/" +
          address.state +
          "\nCEP " +
          address.cep +
          (address.access ? "\nAcesso " + address.access : ""),
      );
    }
    if (question) content.push("Minha dúvida\n" + question);
    if (conversation) content.push("Resumo do atendimento\n" + conversation);
    content.push(
      "Frete, disponibilidade e prazo a confirmar. Solicitação de orçamento, sem pagamento realizado.",
    );
    return content.join("\n\n");
  }
  return {
    money,
    payment,
    paymentText,
    cartTotal,
    lineText,
    leadMessage,
  };
});

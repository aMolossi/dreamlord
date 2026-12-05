(() => {
  "use strict";
  const { products, categories, whatsapp } = window.DREAMLORD_DATA;
  const faq = window.DREAMLORD_KNOWLEDGE.entries;
  const commerce = window.DREAMLORD_COMMERCE;
  const { money } = commerce;
  const state = {
    category: "Todos",
    cart: [],
    step: 1,
    method: "",
    count: 10,
    address: {},
    helpContext: "",
  };
  const productDialog = document.querySelector("#product-dialog");
  const orderDialog = document.querySelector("#order-dialog");
  let assistant;
  const announce = document.querySelector("#announcements");
  let activeProduct;
  let editingIndex = null;
  let productTrigger;
  let cartTrigger;
  const escape = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  const options = (values, selected, placeholder) =>
    (placeholder ? '<option value="">' + placeholder + "</option>" : "") +
    values
      .map(
        (value) =>
          '<option value="' +
          escape(value) +
          '" ' +
          (value === selected ? "selected" : "") +
          ">" +
          escape(value) +
          "</option>",
      )
      .join("");
  const unique = (values) => [...new Set(values.filter(Boolean))];
  function header(title, id) {
    return (
      '<header class="dialog-header"><h2 id="' +
      id +
      '">' +
      escape(title) +
      '</h2><button type="button" class="close-button" data-close aria-label="Fechar">×</button></header>'
    );
  }
  function filterValues() {
    return Object.fromEntries(new FormData(document.querySelector("#filters")));
  }
  function matchingVariants(product, filters) {
    return product.variants.filter(
      (variant) =>
        (!filters.size || variant.size === filters.size) &&
        (!filters.density ||
          (variant.density || product.density) === filters.density),
    );
  }
  function renderCategories() {
    document.querySelector("#categories").innerHTML = categories
      .map(
        (category) =>
          '<button type="button" data-category="' +
          escape(category) +
          '" aria-pressed="' +
          (category === state.category) +
          '">' +
          escape(category) +
          "</button>",
      )
      .join("");
  }
  function renderCatalog() {
    const filters = filterValues();
    const normalize = (value) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const terms = normalize(filters.search).split(/\s+/).filter(Boolean);
    let visible = products.filter((product) => {
      const text = normalize(
        [
          product.name,
          product.category,
          product.description,
          product.technology,
          product.density,
          ...product.variants.map((variant) => variant.density),
        ].join(" "),
      );
      return (
        (state.category === "Todos" || product.category === state.category) &&
        (!filters.technology || product.technology === filters.technology) &&
        terms.every((term) => text.includes(term)) &&
        matchingVariants(product, filters).length
      );
    });
    const minPrice = (product) =>
      Math.min(
        ...matchingVariants(product, filters).map((variant) => variant.price),
      );
    if (filters.sort !== "featured")
      visible.sort(
        (a, b) =>
          (minPrice(a) - minPrice(b)) * (filters.sort === "low" ? 1 : -1),
      );
    document.querySelector("#result-count").textContent =
      visible.length +
      (visible.length === 1 ? " produto encontrado" : " produtos encontrados");
    document.querySelector("#products").innerHTML = visible.length
      ? visible
          .map((product) => {
            const price = minPrice(product);
            return (
              '<article class="product-card"><button class="product-image" data-open="' +
              product.id +
              '" aria-label="Ver ' +
              escape(product.name) +
              '"><img src="assets/' +
              product.image +
              '.webp" alt="Ambiente ilustrativo DreamLord para ' +
              escape(product.name) +
              '" width="600" height="500" loading="lazy"><span class="product-tag">' +
              escape(product.tag) +
              '</span></button><div class="product-body"><p class="product-type">' +
              escape(product.category) +
              "</p><h3>" +
              escape(product.name) +
              '</h3><p class="product-description">' +
              escape(product.description) +
              '</p><p class="product-sizes">' +
              unique(
                matchingVariants(product, filters).map(
                  (variant) => variant.size,
                ),
              )
                .map(escape)
                .join(" · ") +
              '</p><span class="from">A PARTIR DE</span><p class="product-price">' +
              money(price) +
              '</p><p class="installment">até 10x sem juros · ' +
              money(commerce.payment(price, "pix").final) +
              ' no Pix</p><button class="button outline" data-open="' +
              product.id +
              '">Escolher opções <span aria-hidden="true">↗</span></button></div></article>'
            );
          })
          .join("")
      : '<p class="empty">Nenhum produto com esta combinação. Limpe os filtros ou fale com um atendente.</p>';
  }
  function faqMarkup(entry) {
    return (
      '<details class="faq-item"><summary>' +
      escape(entry.question) +
      "</summary><p>" +
      escape(entry.answer) +
      "</p></details>"
    );
  }
  document.querySelector("#faq-list").innerHTML = faq
    .slice(0, 4)
    .map(faqMarkup)
    .join("");
  renderCategories();
  renderCatalog();
  document.querySelector("#filters").addEventListener("input", renderCatalog);
  document.querySelector("#filters").addEventListener("change", renderCatalog);
  document.querySelector("#filters").addEventListener("submit", (event) => {
    event.preventDefault();
    renderCatalog();
  });
  document.querySelector("#clear-filters").addEventListener("click", () => {
    state.category = "Todos";
    document.querySelector("#filters").reset();
    renderCategories();
    renderCatalog();
  });
  function openProduct(id, source, index = null) {
    const product = products.find((item) => item.id === id);
    if (!product) return;
    assistant?.close(false);
    activeProduct = product;
    editingIndex = index;
    productTrigger = source;
    const existing = index === null ? null : state.cart[index];
    const filters = filterValues();
    const selectedSize =
      existing?.size ||
      (product.variants.some((v) => v.size === filters.size)
        ? filters.size
        : "");
    const selectedDensity = existing?.density || filters.density;
    const densities = unique(
      product.variants.map((variant) => variant.density),
    );
    const bases = unique(product.variants.map((variant) => variant.base));
    if (orderDialog.open) orderDialog.close();
    productDialog.innerHTML =
      header(product.name, "product-title") +
      '<div class="dialog-body product-detail"><figure class="detail-photo"><img src="assets/' +
      product.image +
      '.webp" alt="Ambiente ilustrativo de ' +
      escape(product.name) +
      '" width="650" height="650"><figcaption>Foto de ambiente editada com IA. Confira abaixo os itens incluídos nesta seleção.</figcaption></figure><div><p class="eyebrow">' +
      escape(product.tag) +
      '</p><p class="detail-description">' +
      escape(product.description) +
      '</p><p class="detail-includes"><strong>O que está incluído</strong><br>' +
      escape(product.includes) +
      '</p><form class="product-form" id="product-form"><label>Medida<select name="size" aria-label="Medida" required>' +
      options(
        unique(product.variants.map((v) => v.size)),
        selectedSize,
        "Selecione a medida",
      ) +
      "</select></label>" +
      (densities.length
        ? '<label>Densidade<select name="density" aria-label="Densidade" required>' +
          options(densities, selectedDensity, "Selecione a densidade") +
          "</select></label>"
        : "") +
      (bases.length
        ? '<label>Tipo de base<select name="base" aria-label="Tipo de base" required>' +
          options(bases, existing?.base, "Selecione a base") +
          "</select></label>"
        : "") +
      '<div class="two-fields"><label>Cor<select name="color" aria-label="Cor" required>' +
      options(product.colors, existing?.color || product.colors[0]) +
      '</select></label><label>Quantidade<input name="quantity" type="number" min="1" max="20" step="1" value="' +
      (existing?.quantity || 1) +
      '" required></label></div><label>Observações <span class="sr-only">opcional</span><textarea name="note" maxlength="500" placeholder="Outra cor, informação sobre seu espaço…">' +
      escape(existing?.note) +
      '</textarea></label><div class="detail-price" id="detail-price" role="status"></div><button class="button primary" type="submit">' +
      (existing ? "Salvar alterações" : "Adicionar ao orçamento") +
      ' <span aria-hidden="true">+</span></button></form><button class="text-button detail-help" data-product-help>Tenho uma dúvida sobre este produto →</button></div></div>';
    updateProductPrice();
    productDialog.showModal();
  }
  function selectedVariant() {
    const form = document.querySelector("#product-form");
    if (!form || !activeProduct) return null;
    const values = Object.fromEntries(new FormData(form));
    return activeProduct.variants.find(
      (variant) =>
        variant.size === values.size &&
        (!variant.density || variant.density === values.density) &&
        (!variant.base || variant.base === values.base),
    );
  }
  function updateProductPrice() {
    const form = document.querySelector("#product-form");
    const size = form.elements.size.value;
    const density = form.elements.density;
    if (density) {
      const selected = density.value;
      const available = unique(
        activeProduct.variants
          .filter((v) => !size || v.size === size)
          .map((v) => v.density),
      );
      density.innerHTML = options(
        available,
        available.includes(selected) ? selected : "",
        "Selecione a densidade",
      );
    }
    const variant = selectedVariant();
    const quantity = Number(form.elements.quantity.value);
    const output = document.querySelector("#detail-price");
    if (!variant) {
      output.innerHTML =
        "<p>Selecione as opções para ver o valor desta composição.</p>";
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      output.textContent = "Informe uma quantidade inteira de 1 a 20.";
      return;
    }
    const total = variant.price * quantity;
    output.innerHTML =
      "<strong>" +
      money(total) +
      "</strong><p>" +
      money(variant.price) +
      " por unidade · " +
      money(commerce.payment(total, "pix").final) +
      " no Pix</p><p>" +
      escape(variant.measure) +
      (variant.density ? " · " + escape(variant.density) : "") +
      "</p>" +
      (activeProduct.illustrative
        ? '<p class="price-origin">Valor ilustrativo para esta composição demonstrativa.</p>'
        : "");
  }
  productDialog.addEventListener("input", (event) => {
    if (event.target.name !== "note") updateProductPrice();
  });
  productDialog.addEventListener("change", updateProductPrice);
  productDialog.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    if (!form.reportValidity()) return;
    const variant = selectedVariant();
    if (!variant) {
      announce.textContent = "Confira as opções selecionadas.";
      return;
    }
    const values = Object.fromEntries(new FormData(form));
    const line = {
      productId: activeProduct.id,
      variantId: variant.id,
      name: activeProduct.name,
      image: activeProduct.image,
      includes: activeProduct.includes,
      price: variant.price,
      size: variant.size,
      measure: variant.measure,
      density: variant.density || activeProduct.density || "",
      base: variant.base || "",
      color: values.color,
      quantity: Number(values.quantity),
      note: values.note.trim(),
    };
    if (editingIndex === null) state.cart.push(line);
    else state.cart[editingIndex] = line;
    productDialog.close();
    updateCartCount();
    announce.textContent = line.name + " incluído no orçamento.";
    state.step = 1;
    openCart(productTrigger);
  });
  function updateCartCount() {
    assistant?.refresh();
    document.querySelectorAll("[data-cart-count]").forEach((node) => {
      node.textContent = state.cart.reduce(
        (sum, line) => sum + line.quantity,
        0,
      );
    });
  }
  function openCart(source) {
    assistant?.close(false);
    if (source) cartTrigger = source;
    renderOrder();
    if (!orderDialog.open) orderDialog.showModal();
  }
  function orderLines() {
    return state.cart
      .map(
        (line, index) =>
          '<article class="order-line"><img src="assets/' +
          line.image +
          '.webp" alt="' +
          escape(line.name) +
          '" width="74" height="74"><div><h3>' +
          escape(line.name) +
          "</h3><p>" +
          line.quantity +
          " unidade(s) · " +
          escape(line.measure) +
          " · " +
          escape(line.color) +
          (line.density ? " · " + escape(line.density) : "") +
          (line.base ? " · base " + escape(line.base) : "") +
          "</p><p>" +
          escape(line.includes) +
          "</p>" +
          (line.note ? "<p>Observação — " + escape(line.note) + "</p>" : "") +
          '<div class="order-line-actions"><button data-edit-line="' +
          index +
          '">Editar</button><button data-remove-line="' +
          index +
          '">Remover</button></div></div><strong>' +
          money(line.price * line.quantity) +
          "</strong></article>",
      )
      .join("");
  }
  function navigation(back, next) {
    return (
      '<div class="dialog-actions"><button type="button" class="button outline" data-order-back>' +
      escape(back) +
      '</button><button type="submit" class="button primary">' +
      escape(next) +
      " →</button></div>"
    );
  }
  function currentPlan() {
    return state.method
      ? commerce.payment(
          commerce.cartTotal(state.cart),
          state.method,
          state.count,
        )
      : null;
  }
  function paymentPreview() {
    const plan = currentPlan();
    return plan
      ? "<strong>" +
          escape(commerce.paymentText(plan)) +
          '</strong><p class="order-note">Frete a confirmar com a equipe.</p>'
      : "Selecione uma forma de pagamento para simular.";
  }
  function renderOrder() {
    const titles = [
      "Meu orçamento",
      "Como você prefere pagar?",
      "Onde vamos entregar?",
      "Confira sua proposta",
    ];
    let content =
      header(titles[state.step - 1], "order-title") +
      '<div class="dialog-body"><p class="step-label">Etapa ' +
      state.step +
      " de 4</p>";
    if (!state.cart.length) {
      orderDialog.innerHTML =
        header("Meu orçamento", "order-title") +
        '<div class="dialog-body"><p class="notice">Seu orçamento está vazio. Escolha um produto no catálogo para começar.</p><div class="dialog-actions"><button class="button primary" data-close>Escolher produtos →</button></div></div>';
      return;
    }
    if (state.step === 1) {
      content +=
        '<div class="order-lines">' +
        orderLines() +
        '</div><div class="total-row"><span>Subtotal dos produtos</span><strong>' +
        money(commerce.cartTotal(state.cart)) +
        '</strong></div><p class="notice">Você ainda vai escolher o pagamento e informar o endereço. Frete, disponibilidade e prazo serão confirmados pelo atendente.</p><div class="dialog-actions"><button class="button outline" data-close>Adicionar outro produto</button><button class="button primary" data-order-next>Continuar para pagamento →</button></div>';
    }
    if (state.step === 2) {
      const methods = [
        ["pix", "Pix", "5% de desconto sobre o total dos produtos"],
        ["credit", "Cartão de crédito", "De 1 a 10 parcelas sem juros"],
        ["debit", "Cartão de débito", "Pagamento à vista"],
        [
          "boleto",
          "Boleto",
          "30% de entrada no Pix e saldo em até 10x. Sem análise de crédito na condição demonstrada.",
        ],
      ];
      content +=
        '<form id="payment-form"><fieldset class="payment-options"><legend>Forma de pagamento</legend>' +
        methods
          .map(
            ([value, title, description]) =>
              '<label class="payment-choice"><input type="radio" name="method" value="' +
              value +
              '" ' +
              (state.method === value ? "checked" : "") +
              " required><span><strong>" +
              title +
              "</strong><small>" +
              description +
              "</small></span></label>",
          )
          .join("") +
        '</fieldset><label class="payment-select" id="installments-label" ' +
        (!["credit", "boleto"].includes(state.method) ? "hidden" : "") +
        ">Parcelas do " +
        (state.method === "boleto" ? "saldo" : "cartão") +
        '<select name="count">' +
        Array.from(
          { length: 10 },
          (_, i) =>
            '<option value="' +
            (i + 1) +
            '" ' +
            (state.count === i + 1 ? "selected" : "") +
            ">" +
            (i + 1) +
            "x</option>",
        ).join("") +
        '</select></label><div class="payment-preview" id="payment-preview" role="status">' +
        paymentPreview() +
        "</div>" +
        navigation("Voltar aos produtos", "Informar entrega") +
        "</form>";
    }
    if (state.step === 3) {
      const field = (key, label, attributes = "") =>
        "<label>" +
        label +
        '<input name="' +
        key +
        '" value="' +
        escape(state.address[key]) +
        '" ' +
        attributes +
        "></label>";
      content +=
        '<form id="address-form" class="address-form">' +
        field(
          "name",
          "Seu nome",
          'autocomplete="name" minlength="2" maxlength="100" required',
        ) +
        '<div class="delivery-grid">' +
        field(
          "cep",
          "CEP",
          'autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{5}-?[0-9]{3}" maxlength="9" placeholder="00000-000" required',
        ) +
        field(
          "state",
          "Estado (UF)",
          'autocomplete="address-level1" pattern="[A-Za-z]{2}" maxlength="2" placeholder="MT" required',
        ) +
        "</div>" +
        field(
          "street",
          "Rua ou avenida",
          'autocomplete="address-line1" maxlength="160" required',
        ) +
        '<div class="delivery-grid">' +
        field("number", "Número ou s/n", 'maxlength="20" required') +
        field(
          "complement",
          "Complemento (opcional)",
          'autocomplete="address-line2" maxlength="100"',
        ) +
        '</div><div class="delivery-grid">' +
        field("neighborhood", "Bairro", 'maxlength="100" required') +
        field(
          "city",
          "Cidade",
          'autocomplete="address-level2" maxlength="100" required',
        ) +
        '</div><label>Condições de acesso (opcional)<textarea name="access" maxlength="300" placeholder="Apartamento, andar, elevador, escadas…">' +
        escape(state.address.access) +
        '</textarea></label><p class="notice">Usaremos estes dados para preparar a solicitação de entrega. Eles ficam na memória desta página até você decidir enviá-los pelo WhatsApp. <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a>.</p>' +
        navigation("Voltar ao pagamento", "Revisar proposta") +
        "</form>";
    }
    if (state.step === 4) {
      const plan = currentPlan();
      const address = state.address;
      content +=
        '<div class="order-lines">' +
        orderLines() +
        '</div><section class="review-section"><h3>Pagamento</h3><p>' +
        escape(commerce.paymentText(plan)) +
        '</p><button class="text-button" data-step="2">Editar pagamento</button></section><section class="review-section"><h3>Entrega</h3><p>' +
        escape(address.name) +
        "\n" +
        escape(address.street) +
        ", " +
        escape(address.number) +
        (address.complement ? " · " + escape(address.complement) : "") +
        "\n" +
        escape(address.neighborhood) +
        " · " +
        escape(address.city) +
        "/" +
        escape(address.state) +
        "\nCEP " +
        escape(address.cep) +
        (address.access ? "\nAcesso — " + escape(address.access) : "") +
        '</p><button class="text-button" data-step="3">Editar endereço</button></section><div class="total-row"><span>Total dos produtos' +
        (plan.discount ? " com desconto" : "") +
        "</span><strong>" +
        money(plan.final) +
        '</strong></div><p class="notice">Esta é uma solicitação de orçamento. Frete, prazo e disponibilidade dependem da confirmação da equipe. O WhatsApp abrirá com o resumo e você decide se deseja enviar.</p><a class="button primary whatsapp-link" href="' +
        escape(
          whatsappLink(commerce.leadMessage(state.cart, plan, state.address)),
        ) +
        '" target="_blank" rel="noopener noreferrer">Enviar proposta pelo WhatsApp ↗</a><div class="dialog-actions"><button class="text-button" data-step="1">Voltar aos produtos</button><button class="text-button" data-order-help>Tenho uma dúvida</button></div>';
    }
    orderDialog.innerHTML = content + "</div>";
    orderDialog.scrollTop = 0;
    const heading = orderDialog.querySelector("#order-title");
    heading.tabIndex = -1;
    if (orderDialog.open) heading.focus({ preventScroll: true });
  }
  function whatsappLink(message) {
    const number = String(whatsapp || "").replace(/\D/g, "");
    const recipient = /^[1-9]\d{7,14}$/.test(number) ? number : "";
    return "https://wa.me/" + recipient + "?text=" + encodeURIComponent(message);
  }
  orderDialog.addEventListener("change", (event) => {
    if (event.target.name === "method") {
      state.method = event.target.value;
      renderOrder();
      orderDialog.querySelector('input[value="' + state.method + '"]').focus();
    }
    if (event.target.name === "count") {
      state.count = Number(event.target.value);
      document.querySelector("#payment-preview").innerHTML = paymentPreview();
    }
  });
  orderDialog.addEventListener("input", (event) => {
    if (event.target.closest("#address-form") && event.target.name)
      state.address[event.target.name] = event.target.value;
  });
  orderDialog.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!event.target.reportValidity()) return;
    if (event.target.id === "address-form") {
      for (const control of event.target.elements) {
        if (control.name && typeof control.value === "string")
          control.value = control.value.trim();
      }
      if (!event.target.reportValidity()) return;
      state.address = Object.fromEntries(new FormData(event.target));
      state.address.state = state.address.state.toUpperCase();
      const validStates = [
        "AC",
        "AL",
        "AP",
        "AM",
        "BA",
        "CE",
        "DF",
        "ES",
        "GO",
        "MA",
        "MT",
        "MS",
        "MG",
        "PA",
        "PB",
        "PR",
        "PE",
        "PI",
        "RJ",
        "RN",
        "RS",
        "RO",
        "RR",
        "SC",
        "SP",
        "SE",
        "TO",
      ];
      if (!validStates.includes(state.address.state)) {
        event.target.elements.state.setCustomValidity(
          "Informe uma UF brasileira válida.",
        );
        event.target.elements.state.reportValidity();
        event.target.elements.state.addEventListener(
          "input",
          () => event.target.elements.state.setCustomValidity(""),
          { once: true },
        );
        return;
      }
    }
    state.step++;
    renderOrder();
  });
  function openHelp(context = "") {
    const source = document.activeElement;
    if (productDialog.open) productDialog.close();
    if (orderDialog.open) orderDialog.close();
    assistant.open({ interest: context, source });
  }
  document.addEventListener("click", (event) => {
    const category = event.target.closest("[data-category]");
    if (category) {
      state.category = category.dataset.category;
      renderCategories();
      renderCatalog();
      document
        .querySelector('[data-category="' + state.category + '"]')
        .focus({ preventScroll: true });
    }
    const open = event.target.closest("[data-open]");
    if (open) openProduct(open.dataset.open, open);
    const close = event.target.closest("[data-close]");
    if (close) close.closest("dialog").close();
    if (event.target.closest("[data-cart]"))
      openCart(event.target.closest("[data-cart]"));
    if (event.target.closest("[data-order-next]")) {
      state.step = 2;
      renderOrder();
    }
    if (event.target.closest("[data-order-back]")) {
      state.step = Math.max(1, state.step - 1);
      renderOrder();
    }
    const step = event.target.closest("[data-step]");
    if (step) {
      state.step = Number(step.dataset.step);
      renderOrder();
    }
    const remove = event.target.closest("[data-remove-line]");
    if (remove) {
      state.cart.splice(Number(remove.dataset.removeLine), 1);
      updateCartCount();
      renderOrder();
    }
    const edit = event.target.closest("[data-edit-line]");
    if (edit) {
      const index = Number(edit.dataset.editLine);
      openProduct(state.cart[index].productId, edit, index);
    }
    if (event.target.closest("[data-help],[data-order-help]")) openHelp();
    if (event.target.closest("[data-product-help]")) {
      const values = Object.fromEntries(
        new FormData(document.querySelector("#product-form")),
      );
      openHelp(
        "Produto de interesse — " +
          activeProduct.name +
          (values.size ? " · " + values.size : "") +
          (values.density ? " · " + values.density : "") +
          (values.base ? " · base " + values.base : "") +
          (values.note ? "\nObservação — " + values.note : ""),
      );
    }
  });
  orderDialog.addEventListener("close", () => {
    if (cartTrigger?.isConnected) cartTrigger.focus({ preventScroll: true });
  });

  assistant = window.createDreamLordChat({
    getContext: () => ({
      cart: state.cart,
      plan: currentPlan(),
      address: state.address,
    }),
    onOpenProduct: openProduct,
    onOpenCart: openCart,
  });

  const cookieDialog = document.querySelector("#privacy-dialog");
  const cookieKey = "dreamlord-cookie-choice";
  let preference;
  try {
    preference = JSON.parse(localStorage.getItem(cookieKey));
  } catch {
    preference = null;
  }
  if (
    preference?.version !== 1 ||
    preference.expires <= Date.now() ||
    !["accepted", "essential"].includes(preference.choice)
  )
    cookieDialog.show();
  document.querySelectorAll("[data-cookie-choice]").forEach((button) =>
    button.addEventListener("click", () => {
      try {
        localStorage.setItem(
          cookieKey,
          JSON.stringify({
            version: 1,
            choice: button.dataset.cookieChoice,
            expires: Date.now() + 180 * 86400000,
          }),
        );
      } catch {

      }
      cookieDialog.close();
    }),
  );
  document
    .querySelectorAll("[data-cookie-settings]")
    .forEach((button) =>
      button.addEventListener("click", () => cookieDialog.show()),
    );
})();

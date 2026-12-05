(function (root) {
  "use strict";
  root.createDreamLordChat = function ({
    getContext,
    onOpenProduct,
    onOpenCart,
  }) {
    const { products, categories, whatsapp } = root.DREAMLORD_DATA;
    const knowledge = root.DREAMLORD_KNOWLEDGE;
    const search = root.DREAMLORD_SEARCH.create(knowledge.entries);
    const commerce = root.DREAMLORD_COMMERCE;
    const dialog = document.querySelector("#assistant-dialog");
    const launcher = document.querySelector("#assistant-launcher");
    const log = dialog.querySelector("[data-chat-log]");
    const actions = dialog.querySelector("[data-chat-actions]");
    const form = dialog.querySelector("form");
    const input = form.elements.message;
    const session = {
      stage: "question",
      interest: "",
      payment: "",
      delivery: "",
      questions: [],
      lastTopic: "",
    };
    let trigger = launcher;
    function scroll() {
      log.scrollTop = log.scrollHeight;
    }
    function message(text, role = "bot") {
      const bubble = document.createElement("div");
      bubble.className = "chat-message chat-message-" + role;
      const label = document.createElement("span");
      label.className = "sr-only";
      label.textContent =
        role === "user" ? "Você disse. " : "Assistente DreamLord. ";
      const content = document.createElement("p");
      content.textContent = text;
      bubble.append(label, content);
      log.append(bubble);
      scroll();
      return bubble;
    }
    function choices(items) {
      actions.replaceChildren();
      for (const item of items) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chat-choice";
        button.textContent = item.label;
        button.addEventListener("click", item.run);
        actions.append(button);
      }
      scroll();
    }
    function summary() {
      const parts = [];
      if (session.interest) parts.push("Interesse\n" + session.interest);
      if (session.payment)
        parts.push("Preferência de pagamento\n" + session.payment);
      if (session.delivery)
        parts.push("Entrega informada no chat\n" + session.delivery);
      const recent = session.questions.slice(-6);
      const answered = recent.filter((item) => item.topic && !item.pending);
      const pending = recent.filter((item) => item.pending);
      if (answered.length)
        parts.push(
          "Últimas dúvidas orientadas\n" +
            answered
              .map((item) => "- " + item.text + "\n  Tema: " + item.topic)
              .join("\n"),
        );
      if (pending.length)
        parts.push(
          "Dúvidas para confirmar com a equipe\n" +
            pending.map((item) => "- " + item.text).join("\n"),
        );
      return parts.join("\n\n");
    }
    function handoffMessage() {
      const context = getContext();
      return commerce.leadMessage(
        context.cart,
        context.plan,
        context.address,
        "",
        summary(),
      );
    }
    function refresh() {
      dialog.querySelectorAll("[data-chat-whatsapp]").forEach((link) => {
        link.href =
          "https://wa.me/" +
          (/^[1-9]\d{7,14}$/.test(whatsapp) ? whatsapp : "") +
          "?text=" +
          encodeURIComponent(handoffMessage());
      });
    }
    function questionActions() {
      choices([
        {
          label: "Tirar outra dúvida",
          run: () => {
            session.stage = "question";
            message(
              "Pode perguntar. Vou consultar as informações da DreamLord.",
            );
            topicChoices();
            input.focus();
          },
        },
        { label: "Escolher produto", run: showCategories },
        { label: "Levar ao WhatsApp", run: startHandoff },
      ]);
    }
    function topicChoices() {
      choices([
        { label: "Pagamento", run: () => ask("Como posso pagar?") },
        {
          label: "Medidas",
          run: () => ask("Quais são as medidas disponíveis?"),
        },
        {
          label: "Base baú",
          run: () => ask("Qual a diferença entre base simples e base baú?"),
        },
        {
          label: "Entrega",
          run: () => ask("Quanto custa o frete e quando chega?"),
        },
      ]);
    }
    function reply(entry, record) {
      session.lastTopic = entry.id;
      record.topic = entry.question;
      record.pending = Boolean(entry.handoff);
      message(entry.answer);
      if (entry.handoff) startHandoff();
      else questionActions();
      refresh();
    }
    function ask(text) {
      session.stage = "question";
      message(text, "user");
      const record = { text, topic: "", pending: false };
      session.questions.push(record);
      const result = search.search(text, { lastTopic: session.lastTopic });
      if (result.kind === "match") {
        reply(result.matches[0], record);
        return;
      }
      if (result.kind === "suggestions") {
        message(
          "Encontrei assuntos próximos. Qual deles corresponde à sua dúvida?",
        );
        choices([
          ...result.matches.map((entry) => ({
            label: entry.question,
            run: () => reply(entry, record),
          })),
          {
            label: "Minha dúvida é outra",
            run: () => {
              record.pending = true;
              message("Vou levar sua pergunta ao atendente para ele conferir.");
              startHandoff();
            },
          },
        ]);
        return;
      }
      record.pending = true;
      message(
        "Não encontrei uma resposta segura para essa pergunta na base da DreamLord. Vou incluir sua dúvida no resumo para o atendente.",
      );
      startHandoff();
    }
    function showCategories() {
      session.stage = "question";
      message("Qual parte do quarto você está procurando?");
      choices(
        categories
          .filter((category) => category !== "Todos")
          .map((category) => ({
            label: category,
            run: () => {
              message(category, "user");
              session.interest = category;
              message(
                "Escolha um produto para conhecer as opções ou levar seu interesse ao atendente.",
              );
              choices(
                products
                  .filter((product) => product.category === category)
                  .map((product) => ({
                    label: product.name,
                    run: () => selectProduct(product),
                  })),
              );
            },
          })),
      );
    }
    function selectProduct(product) {
      session.interest =
        product.name + " — " + product.description + "\n" + product.includes;
      message(product.name, "user");
      message(
        product.description +
          "\n\n" +
          product.includes +
          "\nA partir de " +
          commerce.money(
            Math.min(...product.variants.map((variant) => variant.price)),
          ) +
          ". Selecione as opções para conferir o preço da composição.",
      );
      choices([
        {
          label: "Ver opções do produto",
          run: () => {
            close(false);
            onOpenProduct(product.id, launcher);
          },
        },
        {
          label: "Tirar uma dúvida",
          run: () => {
            message("Qual é sua dúvida sobre " + product.name + "?");
            session.stage = "question";
            topicChoices();
            input.focus();
          },
        },
        { label: "Levar ao WhatsApp", run: startHandoff },
      ]);
      refresh();
    }
    function choosePayment() {
      const context = getContext();
      if (context.plan || session.payment) {
        chooseDelivery();
        return;
      }
      session.stage = "payment";
      message(
        "Você já tem uma preferência de pagamento? Pode escolher ou deixar para combinar no WhatsApp.",
      );
      choices(
        [
          "Pix com 5% de desconto",
          "Cartão em até 10x sem juros",
          "Cartão de débito",
          "Boleto: 30% de entrada no Pix + saldo em até 10x",
          "Ainda não decidi",
        ].map((label) => ({
          label,
          run: () => {
            message(label, "user");
            session.payment = label;
            chooseDelivery();
          },
        })),
      );
    }
    function chooseDelivery() {
      const context = getContext();
      if (context.address.street || session.delivery) {
        finish();
        return;
      }
      session.stage = "delivery";
      message(
        "Se quiser adiantar a entrega, informe cidade, bairro ou endereço. Pode também deixar para o atendente.",
      );
      choices([
        {
          label: "Informo a entrega no WhatsApp",
          run: () => {
            message("Informo a entrega no WhatsApp", "user");
            session.delivery = "A informar no WhatsApp";
            finish();
          },
        },
      ]);
    }
    function startHandoff() {
      if (getContext().cart.length || session.interest) {
        choosePayment();
        return;
      }
      session.stage = "interest";
      message(
        "Qual produto ou conjunto despertou seu interesse? Pode escrever ou seguir ainda sem uma escolha.",
      );
      choices([
        {
          label: "Ainda estou escolhendo",
          run: () => {
            message("Ainda estou escolhendo", "user");
            session.interest = "Ainda está escolhendo um produto";
            choosePayment();
          },
        },
      ]);
    }
    function finish() {
      session.stage = "question";
      const context = getContext();
      const overview = [
        context.cart.length
          ? context.cart
              .map(
                (line) =>
                  line.quantity + " × " + line.name + " · " + line.measure,
              )
              .join("\n")
          : session.interest,
        context.plan ? commerce.paymentText(context.plan) : session.payment,
        context.address.street
          ? "Entrega: " +
            context.address.street +
            ", " +
            context.address.number +
            " · " +
            context.address.city +
            "/" +
            context.address.state
          : session.delivery,
      ]
        .filter(Boolean)
        .join("\n\n");
      const bubble = message(
        "Seu resumo está pronto.\n\n" +
          overview +
          "\n\nSuas dúvidas também serão incluídas. O WhatsApp abre com a mensagem para você revisar e enviar.",
      );
      const link = document.createElement("a");
      link.className = "button primary chat-whatsapp";
      link.dataset.chatWhatsapp = "";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Continuar no WhatsApp ↗";
      bubble.append(link);
      refresh();
      choices([
        {
          label: "Continuar conversando",
          run: () => {
            message("Pode perguntar mais. Seu interesse continua no resumo.");
            topicChoices();
            input.focus();
          },
        },
      ]);
    }
    function open({ interest = "", source = launcher } = {}) {
      trigger = source;
      if (!dialog.open) dialog.show();
      launcher.setAttribute("aria-expanded", "true");
      if (!log.childElementCount) {
        message(
          "Olá! Sou o assistente de compras da DreamLord. Posso ajudar com produtos e dúvidas e preparar um resumo para você conversar com o atendente no WhatsApp.",
        );
        topicChoices();
      }
      if (interest && interest !== session.interest) {
        session.interest = interest;
        session.stage = "question";
        message(
          "Anotei seu interesse.\n" +
            interest +
            "\n\nO que você gostaria de saber?",
        );
        topicChoices();
      }
      refresh();
      input.focus({ preventScroll: true });
      scroll();
    }
    function close(restoreFocus = true) {
      dialog.close();
      launcher.setAttribute("aria-expanded", "false");
      if (restoreFocus && trigger?.isConnected)
        trigger.focus({ preventScroll: true });
    }
    launcher.addEventListener("click", () => (dialog.open ? close() : open()));
    dialog
      .querySelector("[data-chat-close]")
      .addEventListener("click", () => close());
    dialog
      .querySelector("[data-chat-products]")
      .addEventListener("click", showCategories);
    dialog
      .querySelector("[data-chat-handoff]")
      .addEventListener("click", startHandoff);
    dialog.querySelector("[data-chat-cart]").addEventListener("click", () => {
      close(false);
      onOpenCart(launcher);
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (text.length < 2) {
        input.setCustomValidity(
          "Escreva uma mensagem com pelo menos dois caracteres.",
        );
        input.reportValidity();
        input.addEventListener("input", () => input.setCustomValidity(""), {
          once: true,
        });
        return;
      }
      input.value = "";
      if (/^(?:ola|oi|bom dia|boa tarde|boa noite)[!. ]*$/i.test(text)) {
        message(text, "user");
        message(
          "Olá! Posso ajudar a escolher um produto ou esclarecer sua dúvida. O que você procura?",
        );
        topicChoices();
        return;
      }
      if (
        session.stage !== "question" &&
        /\?|^(?:como|qual|quanto|quando|onde|por que)\b/i.test(text)
      ) {
        ask(text);
        return;
      }
      if (session.stage === "interest") {
        message(text, "user");
        session.interest = text;
        choosePayment();
      } else if (session.stage === "payment") {
        message(text, "user");
        session.payment = text;
        chooseDelivery();
      } else if (session.stage === "delivery") {
        message(text, "user");
        session.delivery = text;
        finish();
      } else ask(text);
      input.focus({ preventScroll: true });
    });
    return { open, close, summary, refresh };
  };
})(window);

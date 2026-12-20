(function () {
  "use strict";

  var loginForm = document.getElementById("admin-login-form");
  if (!loginForm) return;

  var loginSection = document.getElementById("admin-login");
  var panel = document.getElementById("admin-panel");
  var loginStatus = document.getElementById("admin-login-status");
  var panelStatus = document.getElementById("admin-panel-status");
  var requestList = document.getElementById("admin-requests");
  var password = "";
  var endpoint = "/.netlify/functions/requests";
  var statusLabels = {
    received: "Recebido",
    in_review: "Em análise",
    quoted: "Orçamentado",
    confirmed: "Confirmado",
    completed: "Concluído",
    cancelled: "Cancelado"
  };

  function setStatus(element, message, state) {
    element.textContent = message;
    element.className = "admin-status" + (state ? " is-" + state : "");
  }

  async function responseData(response) {
    try {
      return await response.json();
    } catch {
      throw new Error("O servidor devolveu uma resposta inválida.");
    }
  }

  function appendDetail(parent, label, value) {
    if (!value) return;
    var row = document.createElement("div");
    var term = document.createElement("dt");
    var description = document.createElement("dd");
    term.textContent = label;
    description.textContent = String(value);
    row.appendChild(term);
    row.appendChild(description);
    parent.appendChild(row);
  }

  function makeRequestCard(request) {
    var article = document.createElement("article");
    article.className = "admin-request-card";

    var heading = document.createElement("div");
    heading.className = "admin-request-title";
    var title = document.createElement("h3");
    var reference = document.createElement("span");
    title.textContent = request.name;
    reference.textContent = request.reference;
    heading.appendChild(title);
    heading.appendChild(reference);
    article.appendChild(heading);

    var details = document.createElement("dl");
    details.className = "admin-request-details";
    appendDetail(details, "Modalidade", request.type === "transporte" ? "Transporte" : "Aluguer de viatura");
    appendDetail(details, "Telefone", request.phone);
    appendDetail(details, "E-mail", request.email);
    appendDetail(details, "Origem / levantamento", request.origin);
    appendDetail(details, "Destino / rota", request.destination);
    appendDetail(details, "Carga", request.cargo);
    appendDetail(details, "Viatura", request.vehicle);
    appendDetail(details, "Data pretendida", request.serviceDate);
    appendDetail(details, "Duração do aluguer", request.rentalDuration);
    appendDetail(details, "Observações", request.notes);
    appendDetail(details, "Recebido em", new Date(request.createdAt).toLocaleString("pt-AO"));
    article.appendChild(details);

    var form = document.createElement("form");
    form.className = "admin-update-form";
    var statusLabel = document.createElement("label");
    statusLabel.textContent = "Estado";
    var statusSelect = document.createElement("select");
    statusSelect.name = "status";
    Object.keys(statusLabels).forEach(function (value) {
      var option = document.createElement("option");
      option.value = value;
      option.textContent = statusLabels[value];
      option.selected = value === request.status;
      statusSelect.appendChild(option);
    });
    statusLabel.appendChild(statusSelect);

    var costLabel = document.createElement("label");
    costLabel.textContent = "Custo (Kz)";
    var costInput = document.createElement("input");
    costInput.name = "cost";
    costInput.type = "number";
    costInput.min = "0";
    costInput.max = "1000000000";
    costInput.step = "1";
    costInput.inputMode = "numeric";
    costInput.value = request.cost === null ? "" : String(request.cost);
    costLabel.appendChild(costInput);

    var noteLabel = document.createElement("label");
    noteLabel.textContent = "Observação de custos";
    var noteInput = document.createElement("textarea");
    noteInput.name = "costNote";
    noteInput.rows = 2;
    noteInput.maxLength = 500;
    noteInput.value = request.costNote || "";
    noteLabel.appendChild(noteInput);

    var saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "button button-primary";
    saveButton.textContent = "Guardar alterações";
    var updateStatus = document.createElement("p");
    updateStatus.className = "admin-status";
    updateStatus.setAttribute("role", "status");
    updateStatus.setAttribute("aria-live", "polite");

    form.appendChild(statusLabel);
    form.appendChild(costLabel);
    form.appendChild(noteLabel);
    form.appendChild(saveButton);
    form.appendChild(updateStatus);
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      saveButton.disabled = true;
      setStatus(updateStatus, "A guardar…", "pending");
      var value = costInput.value.trim();
      try {
        var response = await fetch(endpoint, {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            authorization: "Bearer " + password
          },
          body: JSON.stringify({
            id: request.id,
            status: statusSelect.value,
            cost: value === "" ? null : Number(value),
            costNote: noteInput.value
          })
        });
        var result = await responseData(response);
        if (!response.ok) throw new Error(result.error || "Não foi possível guardar as alterações.");
        setStatus(updateStatus, "Alterações guardadas.", "success");
        request = result.request;
      } catch (error) {
        console.error("Não foi possível actualizar o pedido.", error);
        setStatus(updateStatus, error.message || "Não foi possível contactar o servidor.", "error");
      } finally {
        saveButton.disabled = false;
      }
    });
    article.appendChild(form);
    return article;
  }

  async function loadRequests() {
    setStatus(panelStatus, "A carregar pedidos…", "pending");
    try {
      var response = await fetch(endpoint, {
        headers: { authorization: "Bearer " + password },
        cache: "no-store"
      });
      var result = await responseData(response);
      if (response.status === 401) {
        password = "";
        panel.hidden = true;
        loginSection.hidden = false;
        requestList.replaceChildren();
        setStatus(loginStatus, result.error || "A sessão expirou. Entre novamente.", "error");
        return;
      }
      if (!response.ok) throw new Error(result.error || "Não foi possível carregar os pedidos.");

      requestList.replaceChildren();
      if (!Array.isArray(result.requests)) throw new Error("O servidor devolveu uma lista de pedidos inválida.");
      if (result.requests.length === 0) {
        requestList.textContent = "Ainda não há pedidos registados.";
      } else {
        result.requests.forEach(function (request) {
          requestList.appendChild(makeRequestCard(request));
        });
      }
      setStatus(panelStatus, result.requests.length + " pedido(s) carregado(s).", "success");
    } catch (error) {
      console.error("Não foi possível carregar os pedidos.", error);
      setStatus(panelStatus, error.message || "Não foi possível contactar o servidor.", "error");
    }
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!loginForm.reportValidity()) return;
    password = document.getElementById("admin-password").value;
    setStatus(loginStatus, "A verificar o acesso…", "pending");

    try {
      var response = await fetch(endpoint, {
        headers: { authorization: "Bearer " + password },
        cache: "no-store"
      });
      var result = await responseData(response);
      if (!response.ok) {
        password = "";
        throw new Error(result.error || "Não foi possível entrar no painel.");
      }
      loginSection.hidden = true;
      panel.hidden = false;
      document.getElementById("admin-password").value = "";
      setStatus(loginStatus, "", "");
      requestList.replaceChildren();
      if (!Array.isArray(result.requests)) throw new Error("O servidor devolveu uma lista de pedidos inválida.");
      if (result.requests.length === 0) {
        requestList.textContent = "Ainda não há pedidos registados.";
      } else {
        result.requests.forEach(function (request) {
          requestList.appendChild(makeRequestCard(request));
        });
      }
      setStatus(panelStatus, result.requests.length + " pedido(s) carregado(s).", "success");
    } catch (error) {
      console.error("Não foi possível autenticar o painel.", error);
      document.getElementById("admin-password").value = "";
      setStatus(loginStatus, error.message || "Não foi possível contactar o servidor.", "error");
    }
  });

  document.getElementById("refresh-requests").addEventListener("click", loadRequests);
  document.getElementById("admin-logout").addEventListener("click", function () {
    password = "";
    panel.hidden = true;
    loginSection.hidden = false;
    requestList.replaceChildren();
    setStatus(panelStatus, "", "");
    setStatus(loginStatus, "Sessão terminada.", "");
  });
})();

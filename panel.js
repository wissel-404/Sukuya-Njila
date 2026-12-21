(function () {
  "use strict";

  var loginForm = document.getElementById("admin-login-form");
  if (!loginForm) return;

  var pwInput = document.getElementById("admin-password");
  var pwToggle = document.getElementById("password-toggle");
  if (pwToggle && pwInput) pwToggle.addEventListener("click", function () {
    var show = pwInput.type === "password";
    pwInput.type = show ? "text" : "password";
    pwToggle.setAttribute("aria-pressed", String(show));
    pwToggle.setAttribute("aria-label", show ? "Esconder palavra-passe" : "Mostrar palavra-passe");
  });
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

  function makeRequestCard(request, mode) {
    var article = document.createElement("article");
    article.className = "admin-request-card";
    if (mode) article.classList.add("mode-" + mode);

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
        loadRequests();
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


  var activeTab = "geral";
  var GROUPS = [["received", "Pendente", "#d3a33d"], ["in_review", "Em análise", "#2b6cb0"], ["quoted", "Orçamentado", "#6b46c1"], ["confirmed", "Aprovado", "#101f3d"], ["completed", "Concluído", "#1b7f4b"], ["cancelled", "Cancelado", "#c53030"]];
  var FLEET = [["Motorizada", "150 kg", "3.500 Kz", "25.000 Kz", "2.000 Kz", "12.000 Kz"], ["Carrinha ligeira", "1.000 kg", "15.000 Kz", "80.000 Kz", "7.000 Kz", "45.000 Kz"], ["Furgão", "1.500 kg", "25.000 Kz", "120.000 Kz", "11.000 Kz", "70.000 Kz"], ["Camião", "10 toneladas", "90.000 Kz", "450.000 Kz", "30.000 Kz", "200.000 Kz"]];
  var VEH = { motorizada: "Motorizada", "carrinha-ligeira": "Carrinha ligeira", furgao: "Furgão", camiao: "Camião" };
  var DUR = { hora: "Por hora", turno: "Por turno", diaria: "Diária", rota: "Rota acordada" };
  var TABS = [["geral", "Visão geral"], ["pedidos", "Pedidos"], ["clientes", "Clientes"], ["viaturas", "Viaturas"], ["motoristas", "Motoristas"], ["reservas", "Reservas"], ["entregas", "Entregas"], ["custos", "Custos e pagamentos"], ["relatorios", "Relatórios"]];

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function fmtDate(d) { return d ? String(d).split("-").reverse().join("/") : ""; }
  function kz(n) { return n === null || n === undefined ? "" : Number(n).toLocaleString("pt-AO") + " Kz"; }
  function table(head, rows, empty) {
    if (!rows.length) return h("p", "admin-empty", empty || "Ainda não há registos.");
    var wrap = h("div", "admin-table-wrap"), t = h("table", "admin-table"), thead = h("thead"), hr = h("tr"), body = h("tbody");
    head.forEach(function (c) { hr.appendChild(h("th", null, c)); });
    thead.appendChild(hr);
    rows.forEach(function (r) {
      var tr = h("tr");
      r.forEach(function (c) { tr.appendChild(h("td", null, c === null || c === undefined || c === "" ? "—" : String(c))); });
      body.appendChild(tr);
    });
    t.appendChild(thead); t.appendChild(body); wrap.appendChild(t);
    return wrap;
  }
  function bars(items) {
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; }).concat([1]));
    var box = h("div", "admin-bars");
    items.forEach(function (i) {
      var row = h("div", "admin-bar-row"), track = h("div", "admin-bar-track"), fill = h("div", "admin-bar-fill");
      fill.style.width = (i[1] / max * 100) + "%"; fill.style.background = i[2] || "#d3a33d";
      track.appendChild(fill);
      row.appendChild(h("span", null, i[0])); row.appendChild(track); row.appendChild(h("strong", null, String(i[1])));
      box.appendChild(row);
    });
    return box;
  }
  function card(title, child) { var c = h("div", "admin-card"); c.appendChild(h("h3", null, title)); c.appendChild(child); return c; }
  function accordion(list, mode, extra) {
    var box = h("div", "admin-accordion");
    if (!list.length) box.appendChild(h("p", "admin-empty", "Ainda não há pedidos registados. Quando um cliente submeter um pedido, aparece aqui."));
    list.forEach(function (r) {
      var d = h("details", "admin-detail"), s = h("summary");
      s.appendChild(h("b", null, r.reference));
      s.appendChild(h("span", null, r.name + " · " + (r.type === "transporte" ? "Transporte" : "Aluguer")));
      s.appendChild(h("em", null, extra ? extra(r) : statusLabels[r.status]));
      d.appendChild(s); d.appendChild(makeRequestCard(r, mode)); box.appendChild(d);
    });
    return box;
  }

  function renderDashboard(list) {
    requestList.replaceChildren();
    var count = {};
    GROUPS.forEach(function (g) { count[g[0]] = list.filter(function (r) { return r.status === g[0]; }).length; });
    var transp = list.filter(function (r) { return r.type === "transporte"; });
    var alug = list.filter(function (r) { return r.type === "aluguer"; });
    var nav = h("div", "admin-tabs"), panes = {};
    nav.setAttribute("role", "tablist");
    function select(key) {
      activeTab = key;
      Array.prototype.forEach.call(nav.children, function (b) { b.setAttribute("aria-selected", String(b.dataset.tab === key)); });
      Object.keys(panes).forEach(function (k) { panes[k].hidden = k !== key; });
    }
    TABS.forEach(function (t) {
      var b = h("button", "admin-tab", t[1]);
      b.type = "button"; b.dataset.tab = t[0]; b.setAttribute("role", "tab");
      b.addEventListener("click", function () { select(t[0]); });
      nav.appendChild(b);
      panes[t[0]] = h("section", "admin-pane");
    });

    var kpis = h("div", "admin-kpis"), total = h("div", "admin-kpi admin-kpi--total");
    total.appendChild(h("span", null, "Total de pedidos")); total.appendChild(h("strong", null, String(list.length)));
    kpis.appendChild(total);
    GROUPS.forEach(function (g) {
      var k = h("div", "admin-kpi"), l = h("span", null, g[1]), dot = h("i"); dot.style.background = g[2]; l.prepend(dot);
      k.appendChild(l); k.appendChild(h("strong", null, String(count[g[0]]))); kpis.appendChild(k);
    });
    var charts = h("div", "admin-grid2");
    charts.appendChild(card("Pedidos por estado", bars(GROUPS.map(function (g) { return [g[1], count[g[0]], g[2]]; }))));
    charts.appendChild(card("Pedidos por tipo de serviço", bars([["Transporte", transp.length, "#101f3d"], ["Aluguer", alug.length, "#d3a33d"]])));
    panes.geral.appendChild(kpis); panes.geral.appendChild(charts);

    panes.pedidos.appendChild(accordion(list, "details"));

    var clients = {};
    list.forEach(function (r) {
      var c = clients[r.phone] || (clients[r.phone] = { name: r.name, phone: r.phone, email: r.email, n: 0, last: r.createdAt });
      c.n++; if (r.createdAt > c.last) c.last = r.createdAt;
    });
    panes.clientes.appendChild(table(["Nome", "Telefone", "E-mail", "Pedidos", "Último pedido"], Object.keys(clients).map(function (k) { var c = clients[k]; return [c.name, c.phone, c.email, c.n, new Date(c.last).toLocaleDateString("pt-AO")]; }), "Os clientes aparecem aqui depois do primeiro pedido."));

    panes.viaturas.appendChild(table(["Categoria", "Carga máxima", "Transporte urbano", "Interprovincial", "Aluguer/hora", "Aluguer/dia", "Pedidos"], FLEET.map(function (f) {
      var key = Object.keys(VEH).filter(function (k) { return VEH[k] === f[0]; })[0];
      return f.concat([list.filter(function (r) { return r.vehicle === key; }).length]);
    })));
    panes.motoristas.appendChild(h("p", "admin-empty", "Ainda não existe registo de motoristas neste sistema. Esta área fica disponível quando a empresa definir como os motoristas serão registados."));
    panes.reservas.appendChild(table(["Referência", "Cliente", "Viatura", "Duração", "Data", "Estado"], alug.map(function (r) { return [r.reference, r.name, VEH[r.vehicle], DUR[r.rentalDuration], fmtDate(r.serviceDate), statusLabels[r.status]]; }), "Ainda não há reservas de aluguer."));
    panes.entregas.appendChild(table(["Referência", "Cliente", "Origem", "Destino", "Carga", "Data", "Estado"], transp.map(function (r) { return [r.reference, r.name, r.origin, r.destination, r.cargo, fmtDate(r.serviceDate), statusLabels[r.status]]; }), "Ainda não há pedidos de transporte."));

    var priced = list.filter(function (r) { return r.cost !== null && r.cost !== undefined; });
    var sum = priced.reduce(function (a, r) { return a + r.cost; }, 0);
    var tot = h("p", "admin-total", "Total orçamentado: " + kz(sum) + " (" + priced.length + " de " + list.length + " pedidos com custo registado)");
    panes.custos.appendChild(tot); panes.custos.appendChild(accordion(list, "costs", function (r) { return r.cost === null ? "Sem custo" : kz(r.cost); }));

    var rep = h("div", "admin-grid2");
    rep.appendChild(card("Resumo por estado", table(["Estado", "Pedidos"], GROUPS.map(function (g) { return [g[1], count[g[0]]]; }))));
    rep.appendChild(card("Resumo por viatura", table(["Viatura", "Pedidos"], Object.keys(VEH).map(function (k) { return [VEH[k], list.filter(function (r) { return r.vehicle === k; }).length]; }))));
    rep.appendChild(card("Custos", table(["Indicador", "Valor"], [["Total orçamentado", kz(sum)], ["Média por pedido com custo", priced.length ? kz(Math.round(sum / priced.length)) : ""], ["Pedidos sem custo", list.length - priced.length]])));
    panes.relatorios.appendChild(rep);

    requestList.appendChild(nav);
    TABS.forEach(function (t) { requestList.appendChild(panes[t[0]]); });
    select(activeTab);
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
        renderDashboard([]);
      } else {
        renderDashboard(result.requests);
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
        renderDashboard([]);
      } else {
        renderDashboard(result.requests);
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

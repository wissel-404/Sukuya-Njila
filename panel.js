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

  var MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  var PAY = { received: "Orçamento por preparar", in_review: "Orçamento em preparação", quoted: "Orçamento enviado — a aguardar resposta", confirmed: "Orçamento aceite — por pagar", completed: "Serviço concluído", cancelled: "Sem valor a cobrar" };
  var DEMO_DRIVERS = [["Motorista Demo 01", "Motorista de camião", "Em serviço"], ["Motorista Demo 02", "Motorista de furgão", "Disponível"], ["Motorista Demo 03", "Motorista de carrinha", "Em serviço"], ["Motorista Demo 04", "Motorista de carrinha", "Disponível"], ["Estafeta Demo 01", "Estafeta de motorizada", "Em serviço"], ["Estafeta Demo 02", "Estafeta de motorizada", "De folga"]];
  var DEMO_RES = [["SNE-A-EX01", "Cliente Exemplo 01", "Carrinha ligeira", "Diária", "Luanda", "Concluída"], ["SNE-A-EX02", "Cliente Exemplo 02", "Furgão", "Por turno", "Benguela", "Em curso"], ["SNE-A-EX03", "Cliente Exemplo 03", "Motorizada", "Por hora", "Luanda", "Confirmada"], ["SNE-A-EX04", "Cliente Exemplo 04", "Camião", "Rota acordada", "Huambo", "Pendente"]];
  var DEMO_DELIV = [["SNE-T-EX01", "Luanda → Benguela", "Camião", "Motorista Demo 01", "Em trânsito"], ["SNE-T-EX02", "Luanda → Bengo", "Furgão", "Motorista Demo 02", "Agendada"], ["SNE-T-EX03", "Malanje → Luanda", "Carrinha ligeira", "Motorista Demo 03", "Entregue"]];

  function demo(title, node) {
    var box = h("div", "admin-demo");
    var head = h("div", "admin-demo-head"); head.appendChild(h("b", null, title)); head.appendChild(h("span", "admin-badge", "Dados de exemplo — não são pedidos reais"));
    box.appendChild(head); box.appendChild(node);
    return box;
  }
  function csvCell(v) {
    var s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function exportCsv(list) {
    var head = ["Referência", "Cliente", "Telefone", "E-mail", "Tipo", "Origem", "Destino", "Carga", "Viatura", "Duração", "Data pretendida", "Estado", "Custo (Kz)", "Observação de custos", "Recebido em"];
    var rows = list.map(function (r) { return [r.reference, r.name, r.phone, r.email, r.type, r.origin, r.destination, r.cargo, VEH[r.vehicle] || "", DUR[r.rentalDuration] || "", r.serviceDate, statusLabels[r.status], r.cost, r.costNote, r.createdAt]; });
    var text = "\ufeff" + [head].concat(rows).map(function (r) { return r.map(csvCell).join(";"); }).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = "pedidos-sukuya-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function numField(label, unit, value) {
    var l = h("label", "calc-field"); l.appendChild(h("span", null, label + " (" + unit + ")"));
    var i = h("input"); i.type = "number"; i.min = "0"; i.step = "any"; i.value = value; i.inputMode = "decimal"; l.appendChild(i);
    return { label: l, input: i };
  }
  function calculator(list) {
    var box = h("div", "admin-card admin-calc");
    box.appendChild(h("h3", null, "Calculadora de orçamento"));
    box.appendChild(h("p", "admin-note", "Não existem preços oficiais. Introduza as tarifas e o sistema calcula na hora: tarifa base + (valor por km × distância) + acréscimo de urgência."));
    var f = h("div", "calc-grid"), base = numField("Tarifa base", "Kz", "0"), km = numField("Valor por km", "Kz/km", "0"), dist = numField("Distância", "km", "0"), urg = numField("Acréscimo de urgência", "%", "0");
    [base, km, dist, urg].forEach(function (x) { f.appendChild(x.label); });
    var out = h("dl", "calc-out"), sub = h("dd"), ua = h("dd"), tot = h("dd", "calc-total");
    [["Subtotal", sub], ["Acréscimo de urgência", ua], ["Orçamento calculado", tot]].forEach(function (x) { var d = h("div"); d.appendChild(h("dt", null, x[0])); d.appendChild(x[1]); out.appendChild(d); });
    var sel = h("select"); sel.appendChild(new Option("Seleccione o pedido a orçamentar", ""));
    list.forEach(function (r) { sel.appendChild(new Option(r.reference + " — " + r.name, r.id)); });
    var btn = h("button", "button button-primary", "Aplicar ao pedido"); btn.type = "button";
    var msg = h("p", "admin-status"); msg.setAttribute("role", "status");
    var total = 0, note = "";
    function calc() {
      var b = +base.input.value || 0, k = +km.input.value || 0, d = +dist.input.value || 0, u = +urg.input.value || 0;
      var s = b + k * d, ua2 = s * u / 100; total = Math.round(s + ua2);
      sub.textContent = kz(Math.round(s)) || "0 Kz"; ua.textContent = kz(Math.round(ua2)) || "0 Kz"; tot.textContent = kz(total) || "0 Kz";
      note = "Cálculo: base " + b + " Kz + " + k + " Kz/km × " + d + " km + urgência " + u + "%";
      btn.disabled = !sel.value || total <= 0;
    }
    [base, km, dist, urg].forEach(function (x) { x.input.addEventListener("input", calc); });
    sel.addEventListener("change", calc); calc();
    btn.addEventListener("click", async function () {
      btn.disabled = true; setStatus(msg, "A guardar…", "pending");
      try {
        var response = await fetch(endpoint, { method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer " + password }, body: JSON.stringify({ id: sel.value, cost: total, costNote: note }) });
        var result = await responseData(response);
        if (!response.ok) throw new Error(result.error || "Não foi possível guardar o custo.");
        loadRequests();
      } catch (error) { setStatus(msg, error.message || "Não foi possível contactar o servidor.", "error"); btn.disabled = false; }
    });
    var act = h("div", "calc-actions"); act.appendChild(sel); act.appendChild(btn);
    box.appendChild(f); box.appendChild(out); box.appendChild(act); box.appendChild(msg);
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
      nav.appendChild(b); panes[t[0]] = h("section", "admin-pane");
    });

    // Visão geral
    var kpis = h("div", "admin-kpis"), total = h("div", "admin-kpi admin-kpi--total");
    total.appendChild(h("span", null, "Total de pedidos")); total.appendChild(h("strong", null, String(list.length))); kpis.appendChild(total);
    GROUPS.forEach(function (g) {
      var k = h("div", "admin-kpi"), l = h("span", null, g[1]), dot = h("i"); dot.style.background = g[2]; l.prepend(dot);
      k.appendChild(l); k.appendChild(h("strong", null, String(count[g[0]]))); kpis.appendChild(k);
    });
    var months = {};
    list.forEach(function (r) { var k = (r.serviceDate || "").slice(0, 7); if (k) months[k] = (months[k] || 0) + 1; });
    var monthBars = Object.keys(months).sort().map(function (k) { return [MONTHS[+k.slice(5) - 1] + " " + k.slice(0, 4), months[k], "#101f3d"]; });
    var charts = h("div", "admin-grid2");
    charts.appendChild(card("Pedidos por estado", bars(GROUPS.map(function (g) { return [g[1], count[g[0]], g[2]]; }))));
    charts.appendChild(card("Pedidos por tipo de serviço", bars([["Transporte", transp.length, "#101f3d"], ["Aluguer", alug.length, "#d3a33d"]])));
    charts.appendChild(card("Pedidos por mês (data do serviço)", monthBars.length ? bars(monthBars) : h("p", "admin-empty", "Sem pedidos.")));
    var recent = card("Pedidos mais recentes", table(["Referência", "Cliente", "Tipo", "Origem", "Destino", "Data", "Estado"], list.slice(0, 5).map(function (r) { return [r.reference, r.name, r.type === "transporte" ? "Transporte" : "Aluguer", r.origin, r.destination, fmtDate(r.serviceDate), statusLabels[r.status]]; }), "Ainda não há pedidos. Quando um cliente submeter um, aparece aqui."));
    panes.geral.appendChild(kpis); panes.geral.appendChild(charts); panes.geral.appendChild(recent);

    // Pedidos com filtros
    var filters = h("div", "admin-filters"), fs = h("select"), ft = h("select"), info = h("p", "admin-note"), holder = h("div");
    fs.appendChild(new Option("Todos os estados", "")); GROUPS.forEach(function (g) { fs.appendChild(new Option(statusLabels[g[0]], g[0])); });
    ft.appendChild(new Option("Todos os serviços", "")); ft.appendChild(new Option("Transporte", "transporte")); ft.appendChild(new Option("Aluguer", "aluguer"));
    function applyFilter() {
      var f = list.filter(function (r) { return (!fs.value || r.status === fs.value) && (!ft.value || r.type === ft.value); });
      info.textContent = f.length + " de " + list.length + " pedidos apresentados";
      holder.replaceChildren(accordion(f, "details"));
    }
    fs.addEventListener("change", applyFilter); ft.addEventListener("change", applyFilter);
    filters.appendChild(fs); filters.appendChild(ft);
    panes.pedidos.appendChild(filters); panes.pedidos.appendChild(info); panes.pedidos.appendChild(holder); applyFilter();

    // Clientes
    var clients = {};
    list.forEach(function (r) {
      var c = clients[r.phone] || (clients[r.phone] = { name: r.name, phone: r.phone, email: r.email, n: 0, last: r.createdAt });
      c.n++; if (r.createdAt > c.last) c.last = r.createdAt;
    });
    panes.clientes.appendChild(table(["Nome", "Telefone", "E-mail", "Pedidos", "Último pedido"], Object.keys(clients).map(function (k) { var c = clients[k]; return [c.name, c.phone, c.email, c.n, new Date(c.last).toLocaleDateString("pt-AO")]; }), "Os clientes aparecem aqui depois do primeiro pedido."));

    // Viaturas
    panes.viaturas.appendChild(table(["Categoria", "Carga máxima", "Transporte urbano", "Interprovincial", "Aluguer/hora", "Aluguer/dia", "Pedidos"], FLEET.map(function (f) {
      var key = Object.keys(VEH).filter(function (k) { return VEH[k] === f[0]; })[0];
      return f.concat([list.filter(function (r) { return r.vehicle === key; }).length]);
    })));

    // Motoristas (exemplo)
    panes.motoristas.appendChild(demo("Motoristas", table(["Nome (fictício)", "Função", "Estado (fictício)"], DEMO_DRIVERS)));

    // Reservas
    panes.reservas.appendChild(table(["Referência", "Cliente", "Viatura", "Duração", "Data", "Estado"], alug.map(function (r) { return [r.reference, r.name, VEH[r.vehicle], DUR[r.rentalDuration], fmtDate(r.serviceDate), statusLabels[r.status]]; }), "Ainda não há reservas de aluguer reais."));
    panes.reservas.appendChild(demo("Exemplo de reservas", table(["Referência", "Cliente", "Viatura", "Duração", "Local", "Estado"], DEMO_RES)));

    // Entregas
    panes.entregas.appendChild(table(["Referência", "Cliente", "Origem", "Destino", "Carga", "Data", "Estado"], transp.map(function (r) { return [r.reference, r.name, r.origin, r.destination, r.cargo, fmtDate(r.serviceDate), statusLabels[r.status]]; }), "Ainda não há pedidos de transporte reais."));
    panes.entregas.appendChild(demo("Exemplo de atribuição de motoristas", table(["Referência", "Percurso", "Viatura", "Motorista", "Estado"], DEMO_DELIV)));

    // Custos e pagamentos
    var priced = list.filter(function (r) { return r.cost !== null && r.cost !== undefined; });
    var sum = priced.reduce(function (a, r) { return a + r.cost; }, 0);
    panes.custos.appendChild(calculator(list));
    panes.custos.appendChild(h("p", "admin-total", "Total orçamentado: " + (kz(sum) || "0 Kz") + " (" + priced.length + " de " + list.length + " pedidos com custo registado)"));
    panes.custos.appendChild(h("h3", "admin-subtitle", "Situação dos pagamentos"));
    panes.custos.appendChild(table(["Referência", "Cliente", "Estado do pedido", "Custo", "Situação do pagamento"], list.map(function (r) { return [r.reference, r.name, statusLabels[r.status], kz(r.cost), PAY[r.status]]; }), "Sem pedidos."));
    panes.custos.appendChild(h("h3", "admin-subtitle", "Registar ou corrigir custos"));
    panes.custos.appendChild(accordion(list, "costs", function (r) { return r.cost === null ? "Sem custo" : kz(r.cost); }));

    // Relatórios
    var open = count.received + count.in_review, closed = count.completed + count.cancelled;
    var stats = [["Total de pedidos registados", list.length], ["Pedidos de transporte", transp.length], ["Pedidos de aluguer", alug.length], ["Clientes distintos", Object.keys(clients).length], ["Pedidos por tratar (pendentes e em análise)", open], ["Orçamentados e aprovados, a aguardar execução", count.quoted + count.confirmed], ["Pedidos concluídos", count.completed], ["Pedidos cancelados", count.cancelled], ["Taxa de conclusão dos pedidos encerrados", closed ? Math.round(count.completed / closed * 100) + "%" : "—"], ["Total orçamentado", kz(sum) || "0 Kz"]];
    var rep = card("Relatório de gestão — resumo dos pedidos", table(["Indicador", "Valor"], stats));
    var acts = h("div", "admin-report-actions no-print"), bc = h("button", "button button-primary", "Exportar pedidos (CSV)"), bp = h("button", "button button-outline button-outline--dark", "Imprimir relatório");
    bc.type = bp.type = "button";
    bc.addEventListener("click", function () { exportCsv(list); }); bp.addEventListener("click", function () { window.print(); });
    acts.appendChild(bc); acts.appendChild(bp); rep.appendChild(acts);
    panes.relatorios.appendChild(rep);
    var rep2 = h("div", "admin-grid2");
    rep2.appendChild(card("Por viatura", table(["Viatura", "Pedidos"], Object.keys(VEH).map(function (k) { return [VEH[k], list.filter(function (r) { return r.vehicle === k; }).length]; }))));
    rep2.appendChild(card("Por estado", table(["Estado", "Pedidos"], GROUPS.map(function (g) { return [g[1], count[g[0]]]; }))));
    panes.relatorios.appendChild(rep2);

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

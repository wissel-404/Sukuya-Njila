(function () {
  "use strict";
  var dialog = document.getElementById("service-request-modal");
  var form = document.getElementById("service-request-form");
  if (!dialog || !form) return;

  // Lista de localidades de Origem/Destino. Edite aqui para a ajustar à operação da empresa.
  var LOCALITIES = ["Bengo", "Benguela", "Bié", "Cabinda", "Cuando", "Cubango", "Cuanza Norte", "Cuanza Sul", "Cunene", "Huambo", "Huíla", "Icolo e Bengo", "Luanda", "Lunda Norte", "Lunda Sul", "Malanje", "Moxico", "Moxico Leste", "Namibe", "Uíge", "Zaire"];

  var stages = {};
  form.querySelectorAll("[data-request-stage]").forEach(function (el) { stages[el.dataset.requestStage] = el; });
  var confirmation = document.getElementById("request-confirmation");
  var transport = document.getElementById("transport-fields");
  var rental = document.getElementById("rental-fields");
  var nextButton = form.querySelector("[data-request-next]");
  var submitButton = document.getElementById("request-submit");
  var statusFields = document.getElementById("request-status");
  var statusReview = document.getElementById("request-status-review");
  var typeNames = { transporte: "Transporte de mercadorias", aluguer: "Aluguer de viaturas" };

  form.querySelectorAll("[data-locality-select]").forEach(function (select) {
    LOCALITIES.forEach(function (name) { select.appendChild(new Option(name, name)); });
  });

  function currentType() {
    var checked = form.querySelector('input[name="type"]:checked');
    return checked ? checked.value : "";
  }
  function setMode() {
    var renting = currentType() === "aluguer";
    transport.disabled = renting; transport.hidden = renting;
    rental.disabled = !renting; rental.hidden = !renting;
  }
  function show(name) {
    Object.keys(stages).forEach(function (key) { stages[key].hidden = key !== name; });
    dialog.querySelector(".request-modal-panel").scrollTop = 0;
  }
  function setStatus(el, message, state) {
    el.textContent = message;
    el.className = "request-status" + (state ? " is-" + state : "");
  }
  function displayValue(name) {
    var select = form.querySelector('fieldset:not(:disabled) select[name="' + name + '"]');
    if (select) return select.value ? select.selectedOptions[0].text : "";
    var field = form.querySelector('fieldset:not(:disabled) [name="' + name + '"], .request-notes-field [name="' + name + '"]');
    return field ? field.value.trim() : "";
  }
  function reset(detail) {
    form.reset();
    form.hidden = false;
    confirmation.hidden = true;
    submitButton.disabled = false;
    setStatus(statusFields, "");
    setStatus(statusReview, "");
    var today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    document.getElementById("request-date").min = today.toISOString().slice(0, 10);
    var type = detail && detail.type;
    if (typeNames[type]) form.querySelector('input[name="type"][value="' + type + '"]').checked = true;
    setMode();
    nextButton.disabled = !currentType();
    if (detail && detail.vehicle) {
      ["transport-vehicle", "rental-vehicle"].forEach(function (id) {
        var select = document.getElementById(id);
        if (select && Array.prototype.some.call(select.options, function (o) { return o.value === detail.vehicle; })) select.value = detail.vehicle;
      });
    }
    show(currentType() ? "fields" : "choice");
  }
  function goToReview() {
    setStatus(statusFields, "");
    if (!form.reportValidity()) return;
    if (currentType() === "transporte" && displayValue("origin") === displayValue("destination")) {
      setStatus(statusFields, "A origem e o destino devem ser diferentes.", "error");
      return;
    }
    form.querySelectorAll("[data-review-row]").forEach(function (row) {
      var name = row.dataset.reviewRow;
      var value = name === "type" ? typeNames[currentType()] : displayValue(name);
      if (name === "serviceDate" && value) value = value.split("-").reverse().join("/");
      row.querySelector("dd").textContent = value;
      row.hidden = !value;
    });
    setStatus(statusReview, "");
    show("review");
  }

  document.addEventListener("service-request:opened", function (event) { reset(event.detail); });
  form.querySelectorAll('input[name="type"]').forEach(function (input) {
    input.addEventListener("change", function () { setMode(); nextButton.disabled = false; });
  });
  nextButton.addEventListener("click", function () { if (currentType()) show("fields"); });
  form.querySelector("[data-request-change]").addEventListener("click", function () { show("choice"); });
  form.querySelector("[data-request-review]").addEventListener("click", goToReview);
  form.querySelector("[data-request-edit]").addEventListener("click", function () { show("fields"); });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (stages.review.hidden) { if (!stages.choice.hidden) return; goToReview(); return; }
    setStatus(statusReview, "A registar o pedido…", "pending");
    submitButton.disabled = true;
    var registered = false;
    try {
      var response = await fetch("/.netlify/functions/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      });
      var result;
      try { result = await response.json(); } catch (e) { throw new Error("O servidor devolveu uma resposta inválida."); }
      if (!response.ok) throw new Error(result.error || "O servidor não aceitou o pedido.");
      document.getElementById("request-reference-value").textContent = result.reference;
      form.hidden = true;
      confirmation.hidden = false;
      registered = true;
    } catch (error) {
      console.error("Não foi possível registar o pedido.", error);
      setStatus(statusReview, error.message || "Não foi possível contactar o servidor. Tente novamente.", "error");
    } finally {
      submitButton.disabled = registered;
    }
  });
  reset(null);
})();

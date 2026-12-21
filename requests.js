(function () {
  "use strict";
  var dialog = document.getElementById("service-request-modal");
  var form = document.getElementById("service-request-form");
  if (!dialog || !form) return;

  // Localidades. Origem = províncias; Destino = municípios da província de origem + outras províncias.
  // ATENÇÃO: os municípios abaixo seguem a divisão anterior a 2024 (164 municípios). A lei de 2024 criou 326;
  // complete/corrija aqui. Províncias sem lista (Cuando, Cubango, Moxico, Moxico Leste) mostram só as províncias.
  var PROVINCES = ["Bengo", "Benguela", "Bié", "Cabinda", "Cuando", "Cubango", "Cuanza Norte", "Cuanza Sul", "Cunene", "Huambo", "Huíla", "Icolo e Bengo", "Luanda", "Lunda Norte", "Lunda Sul", "Malanje", "Moxico", "Moxico Leste", "Namibe", "Uíge", "Zaire"];
  var MUNICIPIOS = {
    "Bengo": ["Ambriz", "Bula Atumba", "Dande", "Dembos-Quibaxe", "Nambuangongo", "Pango Aluquém"],
    "Benguela": ["Balombo", "Baía Farta", "Benguela", "Bocoio", "Caimbambo", "Catumbela", "Chongorói", "Cubal", "Ganda", "Lobito"],
    "Bié": ["Andulo", "Camacupa", "Catabola", "Chinguar", "Chitembo", "Cuemba", "Cunhinga", "Cuíto", "N'harea"],
    "Cabinda": ["Belize", "Buco-Zau", "Cabinda", "Cacongo"],
    "Cuanza Norte": ["Ambaca", "Banga", "Bolongongo", "Cambambe", "Cazengo", "Golungo Alto", "Gonguembo", "Lucala", "Quiculungo", "Samba Cajú"],
    "Cuanza Sul": ["Amboim", "Cassongue", "Cela", "Waku Kungo", "Conda", "Ebo", "Libolo", "Mussende", "Quibala", "Quilenda", "Seles", "Sumbe"],
    "Cunene": ["Cahama", "Cuanhama", "Curoca", "Cuvelai", "Namacunde", "Ombadja"],
    "Huambo": ["Bailundo", "Caála", "Katchiungo", "Ekunha", "Huambo", "Londuimbale", "Longonjo", "Mungo", "Tchicala-Tcholoanga", "Tchindjenje", "Ucuma"],
    "Huíla": ["Caconda", "Caluquembe", "Chiange", "Chibia", "Chicomba", "Chipindo", "Gambos", "Humpata", "Jamba", "Kuvango", "Lubango", "Matala", "Quilengues", "Quipungo"],
    "Icolo e Bengo": ["Icolo e Bengo", "Quissama"],
    "Luanda": ["Belas", "Cacuaco", "Cazenga", "Luanda", "Quilamba Quiaxi", "Talatona", "Viana"],
    "Lunda Norte": ["Cambulo", "Capenda-Camulemba", "Caungula", "Chitato", "Cuango", "Cuilo", "Lóvua", "Lubalo", "Lucapa", "Xá-Muteba"],
    "Lunda Sul": ["Cacolo", "Dala", "Muconda", "Saurimo"],
    "Malanje": ["Cacuso", "Calandula", "Cambundi-Catembo", "Cangandala", "Caombo", "Cunda-dia-baze", "Kivaba Nzogi", "Luquembo", "Malanje", "Marimba", "Massango", "Mucari", "Quela", "Quirima"],
    "Namibe": ["Bibala", "Camacuio", "Moçâmedes", "Tômbua", "Virei"],
    "Uíge": ["Ambuila", "Bembe", "Buengas", "Bungo", "Cangola", "Damba", "Mucaba", "Negage", "Puri", "Quimbele", "Quitexe", "Santa Cruz", "Sanza Pombo", "Songo", "Uíge", "Maquela do Zombo"],
    "Zaire": ["Cuimba", "M'Banza Kongo", "Noqui", "N'Zeto", "Soyo", "Tomboco"]
  };
  var DEFAULT_ORIGIN = "Luanda";
  var chosenVehicle = "";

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

  var originSelect = document.getElementById("request-origin");
  var destinationSelect = document.getElementById("request-destination");
  PROVINCES.forEach(function (name) { originSelect.appendChild(new Option(name, name)); });
  function refreshDestination() {
    var previous = destinationSelect.value, province = originSelect.value;
    destinationSelect.replaceChildren(new Option("Seleccione o destino", ""));
    var towns = MUNICIPIOS[province] || [];
    if (towns.length) {
      var g1 = document.createElement("optgroup"); g1.label = "Municípios de " + province;
      towns.forEach(function (m) { g1.appendChild(new Option(m, m + ", " + province)); });
      destinationSelect.appendChild(g1);
    }
    var g2 = document.createElement("optgroup"); g2.label = "Outras províncias";
    PROVINCES.filter(function (p) { return p !== province; }).forEach(function (p) { g2.appendChild(new Option(p, p)); });
    destinationSelect.appendChild(g2);
    destinationSelect.value = previous;
    if (destinationSelect.value !== previous) destinationSelect.value = "";
  }
  originSelect.addEventListener("change", refreshDestination);
  function applyVehicle() {
    if (!chosenVehicle) return;
    ["transport-vehicle", "rental-vehicle"].forEach(function (id) {
      var select = document.getElementById(id);
      if (select && Array.prototype.some.call(select.options, function (o) { return o.value === chosenVehicle; })) select.value = chosenVehicle;
    });
  }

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
    if (name === "fields") applyVehicle();
    Object.keys(stages).forEach(function (key) { stages[key].hidden = key !== name; });
    dialog.querySelector(".request-modal-panel").scrollTop = 0;
  }
  function setStatus(el, message, state) {
    el.textContent = message;
    el.className = "request-status" + (state ? " is-" + state : "");
  }
  function displayValue(name) {
    var select = form.querySelector('fieldset:not(:disabled) select[name="' + name + '"]');
    if (select) return select.value ? (select.dataset.localitySelect ? select.value : select.selectedOptions[0].text) : "";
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
    originSelect.value = DEFAULT_ORIGIN;
    refreshDestination();
    chosenVehicle = (detail && detail.vehicle) || "";
    var note = document.getElementById("request-vehicle-note");
    var vname = { motorizada: "Motorizada", "carrinha-ligeira": "Carrinha ligeira", furgao: "Furgão", camiao: "Camião" }[chosenVehicle];
    if (note) { note.hidden = !vname; note.textContent = vname ? "Viatura seleccionada: " + vname : ""; }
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

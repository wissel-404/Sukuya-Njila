(function () {
  "use strict";

  var form = document.getElementById("service-request-form");
  if (!form) return;

  var transportFields = document.getElementById("transport-fields");
  var rentalFields = document.getElementById("rental-fields");
  var status = document.getElementById("request-status");
  var submitButton = form.querySelector('[type="submit"]');
  var dateInput = document.getElementById("request-date");
  var params = new URLSearchParams(window.location.search);
  var requestedType = params.get("tipo");
  var requestedVehicle = params.get("viatura");

  function setMode(type) {
    var renting = type === "aluguer";
    transportFields.disabled = renting;
    transportFields.hidden = renting;
    rentalFields.disabled = !renting;
    rentalFields.hidden = !renting;
  }

  if (requestedType === "transporte" || requestedType === "aluguer") {
    var selectedType = form.querySelector('input[name="type"][value="' + requestedType + '"]');
    if (selectedType) selectedType.checked = true;
  }
  if (requestedVehicle) {
    ["transport-vehicle", "rental-vehicle"].forEach(function (id) {
      var vehicleSelect = document.getElementById(id);
      if (vehicleSelect && Array.prototype.some.call(vehicleSelect.options, function (option) { return option.value === requestedVehicle; })) {
        vehicleSelect.value = requestedVehicle;
      }
    });
  }
  setMode(form.querySelector('input[name="type"]:checked').value);
  var today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateInput.min = today.toISOString().slice(0, 10);

  form.querySelectorAll('input[name="type"]').forEach(function (input) {
    input.addEventListener("change", function () {
      setMode(input.value);
      status.textContent = "";
      status.className = "request-status";
    });
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    status.textContent = "A registar o pedido…";
    status.className = "request-status is-pending";
    submitButton.disabled = true;
    var submitted = false;
    var payload = Object.fromEntries(new FormData(form).entries());

    try {
      var response = await fetch("/.netlify/functions/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      var result;
      try {
        result = await response.json();
      } catch {
        throw new Error("O servidor devolveu uma resposta inválida.");
      }
      if (!response.ok) throw new Error(result.error || "O servidor não aceitou o pedido.");

      status.textContent = "Pedido registado. Guarde a referência " + result.reference + ". A equipa irá validar a solicitação.";
      status.className = "request-status is-success";
      submitted = true;
    } catch (error) {
      console.error("Não foi possível registar o pedido.", error);
      status.textContent = error.message || "Não foi possível contactar o servidor. Tente novamente mais tarde.";
      status.className = "request-status is-error";
    } finally {
      submitButton.disabled = submitted;
    }
  });
})();

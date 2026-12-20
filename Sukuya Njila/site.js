(function () {
  "use strict";

  document.addEventListener("click", function (event) {
    var openTrigger = event.target.closest("[data-service-info]");
    if (openTrigger) {
      var dialogId = openTrigger.dataset.serviceInfo === "transport" ? "transport-service-dialog" : "rental-service-dialog";
      var dialog = document.getElementById(dialogId);
      if (!dialog) {
        console.error("The service information dialog is missing:", dialogId);
        return;
      }
      dialog.showModal();
      return;
    }

    var closeButton = event.target.closest("[data-close-service-modal]");
    if (closeButton) {
      var openDialog = closeButton.closest("dialog");
      if (openDialog) openDialog.close();
      return;
    }

    if (event.target instanceof HTMLDialogElement &&
        event.target.classList.contains("service-info-modal") &&
        event.target.open) {
      event.target.close();
    }
  });

  var phaseTabs = Array.prototype.slice.call(document.querySelectorAll(".phase-tab"));
  var phaseData = {
    entrada: {
      letter: "E",
      title: "Entrada",
      description: "Os dados chegam através dos formulários de transporte e aluguer.",
      location: "Formulário de solicitação de serviços",
      items: ["Dados dos clientes", "Pedidos de transporte", "Pedidos de aluguer", "Origem e destino", "Carga, viatura e duração", "Data pretendida", "Observações adicionais do serviço"]
    },
    processamento: {
      letter: "P",
      title: "Processamento",
      description: "A equipa analisa manualmente os dados, a disponibilidade e os custos antes de actualizar o pedido.",
      location: "Painel de gestão - análise do pedido",
      items: ["Consulta dos dados enviados", "Validação pela equipa", "Verificação de disponibilidade", "Actualização manual do estado", "Registo manual dos custos"]
    },
    saida: {
      letter: "S",
      title: "Saída",
      description: "O protótipo gera uma referência e permite à equipa registar o estado e os custos do pedido.",
      location: "Referência do pedido e painel de gestão - área Custos",
      items: ["Referência gerada no registo", "Estado actual do pedido", "Custo em Kz", "Observação de custos", "Actualização feita pela equipa"]
    },
    retroalimentacao: {
      letter: "R",
      title: "Retroalimentação",
      description: "O modelo prevê usar a informação registada para rever os processos. No protótipo, a consulta e a avaliação são manuais; não há relatórios automáticos.",
      location: "Consulta manual dos pedidos no painel de gestão",
      items: ["Pedidos guardados", "Estado actual", "Custos e observações", "Revisão manual pela equipa", "Melhoria dos procedimentos (objectivo do modelo)"]
    }
  };

  function selectPhase(tab) {
    var phase = phaseData[tab.dataset.phase];
    if (!phase) return;

    phaseTabs.forEach(function (item) {
      item.setAttribute("aria-selected", String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });

    var panel = document.getElementById("system-detail");
    var title = document.getElementById("system-phase-title");
    var description = document.getElementById("system-phase-description");
    var location = document.getElementById("system-phase-location");
    var letter = document.getElementById("system-phase-letter");
    var list = document.getElementById("system-phase-items");
    if (!panel || !title || !description || !location || !letter || !list) return;

    title.textContent = phase.title;
    description.textContent = phase.description;
    location.textContent = phase.location;
    letter.textContent = phase.letter;
    panel.setAttribute("aria-labelledby", tab.id);
    list.replaceChildren();

    phase.items.forEach(function (text, index) {
      var item = document.createElement("li");
      var number = document.createElement("span");
      number.className = "phase-check";
      number.textContent = String(index + 1);
      item.appendChild(number);
      item.appendChild(document.createTextNode(text));
      list.appendChild(item);
    });
  }

  phaseTabs.forEach(function (tab, index) {
    tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
    tab.addEventListener("click", function () { selectPhase(tab); });
    tab.addEventListener("keydown", function (event) {
      var nextIndex = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % phaseTabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index + phaseTabs.length - 1) % phaseTabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = phaseTabs.length - 1;
      else return;
      event.preventDefault();
      phaseTabs[nextIndex].focus();
      selectPhase(phaseTabs[nextIndex]);
    });
  });
})();

(function () {
  "use strict";

  var currentPage = window.location.pathname.split("/").pop() || "Main.dc.html";
  var isHome = currentPage === "Main.dc.html";
  var sections = [
    ["#inicio", "Início"],
    ["#video", "Vídeo institucional"],
    ["#como-funciona", "Como funciona"],
    ["#quem-somos", "Quem somos"],
    ["#frota", "Frota"],
    ["#trabalhe-connosco", "Trabalhe connosco"],
    ["#contactos", "Contactos"]
  ];
  var nav = sections.map(function (entry) {
    var href = isHome ? entry[0] : "./Main.dc.html" + entry[0];
    var active = isHome && window.location.hash === entry[0];
    return '<a href="' + href + '"' + (active ? ' aria-current="location"' : "") + ">" + entry[1] + "</a>";
  }).join("") + '<a href="./painel.html"' + (currentPage === "painel.html" ? ' aria-current="page"' : "") + ">Painel</a>";

  var header = '<header class="site-header"><div class="container header-inner">' +
    '<a class="brand" href="./Main.dc.html#inicio" aria-label="Sukuya Njila Express — início"><img src="./assets/sukuya-njila-logo.png" alt="Sukuya Njila Express — Transportes e Aluguer de Viaturas"></a>' +
    '<nav id="site-menu" class="site-menu" aria-label="Navegação principal" aria-hidden="true" inert>' +
    '<div class="site-menu-heading"><span>Menu</span><button class="site-menu-close" type="button" aria-label="Fechar menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button></div>' +
    '<div class="site-menu-inner">' + nav + '</div>' +
    '<div class="site-menu-footer"><a class="header-cta" href="./solicitar.html" data-open-service-request>Solicitar serviço</a></div>' +
    '</nav>' +
    '<button class="site-menu-backdrop" type="button" aria-label="Fechar menu" hidden></button>' +
    '<div class="header-actions"><a class="header-cta" href="./solicitar.html" data-open-service-request>Solicitar serviço</a>' +
    '<button class="menu-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="site-menu">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></div></header>';

  var footer = '<footer class="site-footer"><div class="container footer-inner">' +
    '<div class="footer-company"><b>Sukuya Njila Express – Transportes &amp; Aluguer de Viaturas, Lda.</b></div>' +
    '<div class="footer-social"><b>Siga-nos nas redes</b><div class="footer-social-links">' +
    '<a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4z"/></svg></a>' +
    '<a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3.5 9h3.4v11.5H3.5zM9 9h3.3v1.6h.1A3.6 3.6 0 0 1 15.7 8c3.5 0 4.2 2.3 4.2 5.2v7.3h-3.4V14c0-1.6 0-3.6-2.2-3.6s-2.5 1.7-2.5 3.5v6.6H9z"/></svg></a>' +
    '<a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zm9.8 1.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg></a>' +
    '</div></div><p class="footer-legal">NIF: 3376010030 · Termos e condições · Política de privacidade</p></div></footer>';

  var headerSlot = document.querySelector("[data-site-header]");
  var footerSlot = document.querySelector("[data-site-footer]");
  if (headerSlot) headerSlot.outerHTML = header;
  if (footerSlot) footerSlot.outerHTML = footer;

  var backLink = '<a class="page-back-link" href="./Main.dc.html" data-page-back><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>Voltar</span></a>';
  var interiorHero = document.querySelector(".interior-hero-content");
  if (interiorHero && !isHome) interiorHero.insertAdjacentHTML("afterbegin", backLink);

  var menu = document.getElementById("site-menu");
  var menuButton = document.querySelector(".menu-toggle");
  var closeButton = document.querySelector(".site-menu-close");
  var menuBackdrop = document.querySelector(".site-menu-backdrop");
  var drawerQuery = window.matchMedia("(max-width: 1279px)");

  function setMenuOpen(open, restoreFocus) {
    if (!menu || !menuButton || !menuBackdrop) return;
    var isDrawer = drawerQuery.matches;
    var isOpen = isDrawer && open;
    menu.classList.toggle("open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    menu.setAttribute("aria-hidden", String(isDrawer && !isOpen));
    menu.inert = isDrawer && !isOpen;
    menuBackdrop.hidden = !isOpen;
    document.body.classList.toggle("nav-open", isOpen);
    if (isOpen && closeButton) closeButton.focus();
    if (!isOpen && restoreFocus) menuButton.focus();
  }

  if (menu && menuButton) {
    setMenuOpen(false, false);
    menuButton.addEventListener("click", function () { setMenuOpen(true, false); });
    if (closeButton) closeButton.addEventListener("click", function () { setMenuOpen(false, true); });
    if (menuBackdrop) menuBackdrop.addEventListener("click", function () { setMenuOpen(false, true); });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenuOpen(false, false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("open")) setMenuOpen(false, true);
    });
    drawerQuery.addEventListener("change", function () { setMenuOpen(false, false); });
  }

  if (document.referrer) {
    document.addEventListener("click", function (event) {
      var link = event.target.closest("[data-page-back]");
      if (!link || window.history.length < 2) return;
      try {
        if (new URL(document.referrer).origin === window.location.origin) {
          event.preventDefault();
          window.history.back();
        }
      } catch (error) {
        console.error("Could not verify the page return destination.", error);
      }
    });
  }

  var requestModalPromise;
  var requestScriptPromise;

  function showRequestLoadError(error) {
    console.error("The service request dialog could not be loaded.", error);
    var status = document.getElementById("request-page-status");
    if (status) {
      status.hidden = false;
      status.textContent = "Não foi possível abrir o formulário. Tente novamente ou contacte a empresa pelo telefone ou WhatsApp indicados nesta página.";
    }
  }

  function loadRequestScript() {
    if (requestScriptPromise) return requestScriptPromise;
    requestScriptPromise = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "./requests.js";
      script.onload = resolve;
      script.onerror = function () { reject(new Error("Não foi possível carregar o fluxo de pedidos.")); };
      document.body.appendChild(script);
    });
    return requestScriptPromise;
  }

  function loadRequestModal() {
    if (requestModalPromise) return requestModalPromise;
    requestModalPromise = fetch("./request-modal.html")
      .then(function (response) {
        if (!response.ok) throw new Error("O servidor devolveu " + response.status + " ao carregar o formulário.");
        return response.text();
      })
      .then(function (markup) {
        var template = document.createElement("template");
        template.innerHTML = markup;
        var dialog = template.content.querySelector("#service-request-modal");
        if (!dialog) throw new Error("O conteúdo do modal de solicitação não é válido.");
        document.body.appendChild(template.content);
        dialog = document.getElementById("service-request-modal");
        dialog.addEventListener("click", function (event) {
          if (event.target === dialog) dialog.close();
        });
        dialog.querySelectorAll("[data-close-request]").forEach(function (button) {
          button.addEventListener("click", function () { dialog.close(); });
        });
        return loadRequestScript().then(function () { return dialog; });
      });
    return requestModalPromise;
  }

  function openRequestModal(url) {
    loadRequestModal().then(function (dialog) {
      var params = url.searchParams;
      dialog.showModal();
      document.dispatchEvent(new CustomEvent("service-request:opened", {
        detail: { type: params.get("tipo"), vehicle: params.get("viatura") }
      }));
    }).catch(function (error) {
      showRequestLoadError(error);
      if (currentPage !== "solicitar.html") window.location.href = url.href;
    });
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-open-service-request]");
    if (!trigger) return;
    event.preventDefault();
    openRequestModal(new URL(trigger.href, window.location.href));
  });

  if (currentPage === "solicitar.html") openRequestModal(new URL(window.location.href));
})();

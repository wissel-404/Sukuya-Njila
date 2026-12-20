(function () {
  "use strict";

  var currentPage = window.location.pathname.split("/").pop() || "Main.dc.html";
  var isHome = currentPage === "Main.dc.html";
  var sections = [
    ["#inicio", "Início"],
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
  }).join("");

  var header = '<header class="site-header"><div class="container header-inner">' +
    '<a class="brand" href="./Main.dc.html#inicio" aria-label="Sukuya Njila Express — início"><img src="./assets/sukuya-njila-logo.png" alt="Sukuya Njila Express — Transportes e Aluguer de Viaturas"></a>' +
    '<nav id="site-menu" class="site-menu" aria-label="Navegação principal" aria-hidden="true" inert>' +
    '<div class="site-menu-heading"><span>Menu</span><button class="site-menu-close" type="button" aria-label="Fechar menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button></div>' +
    '<div class="site-menu-inner">' + nav + '</div>' +
    '</nav>' +
    '<button class="site-menu-backdrop" type="button" aria-label="Fechar menu" hidden></button>' +
    '<div class="header-actions">' +
    '<button class="menu-toggle" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="site-menu">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></div></header>';

  var footer = "<footer class=\"section contact-section footer-unified\" id=\"contactos\"><div class=\"container\"><div class=\"contact-heading\"><p class=\"section-eyebrow\">Fale Connosco</p><h2>Estamos disponíveis para ajudar</h2></div><div class=\"contact-grid\"> <div class=\"contact-item\"> <span class=\"contact-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/></svg></span> <div><h3>Morada</h3><address>Luanda, Angola</address></div> </div> <div class=\"contact-item\"> <span class=\"contact-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 18a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.09 3.18 2 2 0 0 1 4.08 1h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.06 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z\"/></svg></span> <div><h3>Telefone</h3><a href=\"tel:+244927381818\">+244 927 381 818</a></div> </div> <div class=\"contact-item\"> <span class=\"contact-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 4a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.4Z\"/></svg></span> <div><h3>WhatsApp</h3><a href=\"https://wa.me/244927381818\" target=\"_blank\" rel=\"noopener noreferrer\">+244 927 381 818</a></div> </div> <div class=\"contact-item contact-item--social\"> <span class=\"contact-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2z\"/><circle cx=\"4\" cy=\"4\" r=\"2\"/></svg></span> <div><h3>Siga-nos nas redes</h3><div class=\"contact-socials\"><a class=\"social-icon\" href=\"https://www.facebook.com/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Facebook\" title=\"Facebook\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4z\"/></svg></a><a class=\"social-icon\" href=\"https://www.linkedin.com/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"LinkedIn\" title=\"LinkedIn\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3.5 9h3.4v11.5H3.5zM9 9h3.3v1.6h.1A3.6 3.6 0 0 1 15.7 8c3.5 0 4.2 2.3 4.2 5.2v7.3h-3.4V14c0-1.6 0-3.6-2.2-3.6s-2.5 1.7-2.5 3.5v6.6H9z\"/></svg></a><a class=\"social-icon\" href=\"https://www.instagram.com/\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Instagram\" title=\"Instagram\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zm9.8 1.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z\"/></svg></a></div></div> </div></div><div class=\"footer-bottom\"><div class=\"container footer-bottom-inner\"><b>Sukuya Njila Express – Transportes &amp; Aluguer de Viaturas, Lda.</b><span>NIF: 3376010030 · Termos e condições · Política de privacidade</span></div></div></footer>";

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

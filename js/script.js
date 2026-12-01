const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const aberto = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(aberto));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const videoCards = [...document.querySelectorAll(".video-card")];
const emptySearch = document.getElementById("emptySearch");

function pesquisarConteudos() {
  const termo = (searchInput?.value || "").trim().toLocaleLowerCase("pt-BR");
  let encontrados = 0;

  videoCards.forEach((card) => {
    const texto = `${card.innerText} ${card.dataset.search || ""}`.toLocaleLowerCase("pt-BR");
    const corresponde = texto.includes(termo);
    card.hidden = !corresponde;
    if (corresponde) encontrados++;
  });

  if (emptySearch) emptySearch.hidden = encontrados !== 0;
}

if (searchForm) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    location.hash = "videos";
    mostrarTela("videos");
    pesquisarConteudos();
    document.getElementById("videos")?.scrollIntoView({ behavior: "smooth" });
  });
}
searchInput?.addEventListener("input", pesquisarConteudos);

document.querySelectorAll(".video-frame video").forEach((video) => {
  video.addEventListener("error", () => {
    const frame = video.closest(".video-frame");
    if (!frame || frame.querySelector(".video-missing")) return;
    const notice = document.createElement("div");
    notice.className = "video-missing";
    notice.textContent = `Adicione o arquivo ${video.querySelector("source")?.getAttribute("src") || "do vídeo"} à pasta do projeto.`;
    frame.appendChild(notice);
  });
});

const feedbackStatus = document.getElementById("feedbackStatus");
const voteButtons = [...document.querySelectorAll(".vote-button")];
const storageKey = "avaliacao-site-por-tras-das-cameras";
const savedVote = localStorage.getItem(storageKey);

const telas = ["inicio", "videos", "comentarios", "contato"];

function mostrarTela(nome) {
  const alvo = telas.includes(nome) ? nome : "inicio";
  document.querySelectorAll("[data-view]").forEach((secao) => {
    secao.hidden = secao.dataset.view !== alvo;
  });
  if (alvo === "comentarios") carregarGiscus();
  window.scrollTo(0, 0);
}

function telaDaUrl() {
  return location.hash.replace("#", "") || "inicio";
}

window.addEventListener("hashchange", () => mostrarTela(telaDaUrl()));

if (savedVote) {
  voteButtons.forEach((button) => button.classList.toggle("selected", button.dataset.vote === savedVote));
  if (feedbackStatus) feedbackStatus.textContent = "Você já enviou sua avaliação por este navegador. Obrigado!";
}

function emailConfigValida() {
  const config = window.EMAIL_CONFIG;
  return Boolean(
    window.emailjs && config &&
    config.serviceId && config.templateId && config.publicKey &&
    !["SEU_SERVICE_ID", "SEU_TEMPLATE_ID", "SUA_PUBLIC_KEY"].includes(config.serviceId) &&
    !["SEU_SERVICE_ID", "SEU_TEMPLATE_ID", "SUA_PUBLIC_KEY"].includes(config.templateId) &&
    !["SEU_SERVICE_ID", "SEU_TEMPLATE_ID", "SUA_PUBLIC_KEY"].includes(config.publicKey)
  );
}

voteButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    if (localStorage.getItem(storageKey)) {
      if (feedbackStatus) feedbackStatus.textContent = "Você já enviou sua avaliação por este navegador. Obrigado!";
      return;
    }

    if (!emailConfigValida()) {
      if (feedbackStatus) feedbackStatus.textContent = "A avaliação está pronta. Falta configurar o EmailJS para enviar seu voto por e-mail.";
      return;
    }

    const voto = button.dataset.vote;
    const config = window.EMAIL_CONFIG;
    button.disabled = true;
    if (feedbackStatus) feedbackStatus.textContent = "Enviando sua avaliação...";

    try {
      await window.emailjs.send(
        config.serviceId,
        config.templateId,
        {
          tipo_avaliacao: voto === "gostei" ? "Gostei" : "Não gostei",
          pagina: window.location.href,
          data_avaliacao: new Date().toLocaleString("pt-BR"),
          navegador: navigator.userAgent
        },
        { publicKey: config.publicKey }
      );
      localStorage.setItem(storageKey, voto);
      voteButtons.forEach((item) => {
        item.classList.toggle("selected", item === button);
        item.disabled = false;
      });
      if (feedbackStatus) feedbackStatus.textContent = "Obrigado! Sua avaliação foi enviada.";
    } catch (erro) {
      button.disabled = false;
      const codigo = erro?.status ? ` (código ${erro.status})` : "";
      if (feedbackStatus) feedbackStatus.textContent = `Não foi possível enviar agora${codigo}. Tente novamente mais tarde.`;
      console.error("Falha ao enviar avaliação pelo EmailJS:", erro);
    }
  });
});

const chatLink = document.getElementById("chatLink");
chatLink?.addEventListener("click", (event) => {
  const destino = chatLink.getAttribute("href");
  if (!destino || destino === "#") {
    event.preventDefault();
    if (feedbackStatus) feedbackStatus.textContent = "Adicione o link de atendimento no botão de chat.";
  }
});

let giscusCarregado = false;

function carregarGiscus() {
  const container = document.querySelector(".giscus-container");
  if (!container || giscusCarregado) return;
  giscusCarregado = true;
  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  const atributos = {
    "data-repo": "por-de-tras-das-cameras/site",
    "data-repo-id": "R_kgDOV_smJw",
    "data-category": "Announcements",
    "data-category-id": "DIC_kwDOV_smJ84DMWeC",
    "data-mapping": "pathname",
    "data-strict": "0",
    "data-reactions-enabled": "1",
    "data-emit-metadata": "0",
    "data-input-position": "bottom",
    "data-theme": "preferred_color_scheme",
    "data-lang": "pt"
  };
  Object.entries(atributos).forEach(([nome, valor]) => script.setAttribute(nome, valor));
  container.appendChild(script);
}

const giscusContainer = document.querySelector(".giscus-container");
if (giscusContainer) {
  const observer = new MutationObserver(() => {
    if (giscusContainer.querySelector("iframe.giscus-frame")) {
      giscusContainer.querySelector(".giscus-note")?.remove();
      observer.disconnect();
    }
  });
  observer.observe(giscusContainer, { childList: true, subtree: true });
}

mostrarTela(telaDaUrl());

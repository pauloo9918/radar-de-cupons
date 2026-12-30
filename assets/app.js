"use strict";
/* Radar de Cupons — sem build, sem dependência, sem chave.
   Ao abrir, mostra na hora o cache offline (ou os dados embutidos) e busca o
   coupons.json atualizado da página pública no GitHub Pages. Assim, atualizar o
   JSON no repositório atualiza todo mundo, sem baixar APK novo. Sem internet,
   fica o último cache salvo. Luz ambiente: à noite entardecer pastel, nunca preto. */
const URL_CUPONS_REMOTA = "https://pauloo9918.github.io/radar-de-cupons/data/coupons.json";
const CHAVE_CACHE = "radar-cupons-cache-v1";
/* Link oficial de cada loja: é ele que aparece no cartão (a fonte de
   conferência fica só interna no coupons.json, não é exibida). */
const LOJAS = {
  "mercado-livre": { nome: "Mercado Livre", cor: "var(--ml)", url: "https://www.mercadolivre.com.br" },
  "amazon": { nome: "Amazon", cor: "var(--amazon)", url: "https://www.amazon.com.br" },
  "shopee": { nome: "Shopee", cor: "var(--shopee)", url: "https://shopee.com.br" },
  "growth": { nome: "Growth", cor: "var(--growth)", url: "https://www.gsuplementos.com.br" },
  "ifood": { nome: "iFood", cor: "var(--ifood)", url: "https://www.ifood.com.br" },
  "magazine-luiza": { nome: "Magazine Luiza", cor: "var(--magalu)", url: "https://www.magazineluiza.com.br" },
  "americanas": { nome: "Americanas", cor: "var(--americanas)", url: "https://www.americanas.com.br" }
};
const grid = document.getElementById("grid");
const vazio = document.getElementById("vazio");
const resultado = document.getElementById("resultado");
const busca = document.getElementById("busca");
const toast = document.getElementById("toast");
let cupons = [];
let lojaAtiva = "todas";
let toastTimer = null;

function luzAmbiente() {
  const h = new Date().getHours();
  document.body.classList.toggle("noite", h >= 19 || h < 6);
}
luzAmbiente();
setInterval(luzAmbiente, 60000);

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function diasRestantes(validade) {
  const hoje = new Date(); hoje.setHours(0,0,0,0);
  const fim = new Date(validade + "T00:00:00");
  return Math.round((fim - hoje) / 86400000);
}
function textoValidade(validade) {
  if (!validade) return { texto: "Sem data de fim divulgada — confira na loja", urgente: false };
  const d = diasRestantes(validade);
  const data = new Date(validade + "T00:00:00").toLocaleDateString("pt-BR");
  if (d < 0) return { texto: `Venceu em ${data}`, urgente: true, vencido: true };
  if (d === 0) return { texto: `Vence hoje, ${data}`, urgente: true };
  if (d === 1) return { texto: `Vence amanhã, ${data}`, urgente: true };
  return { texto: `Válido até ${data} (${d} dias)`, urgente: d <= 2 };
}

function cartao(c) {
  const loja = LOJAS[c.loja] || { nome: c.loja, cor: "var(--ok)" };
  const v = textoValidade(c.validade);
  const lojaUrl = c.loja_url || loja.url || "";
  return `<article class="cupom" style="--loja-cor:${loja.cor}">
    ${c.exemplo ? '<span class="selo-exemplo">exemplo</span>' : ""}
    <p class="loja">${esc(loja.nome)}</p>
    <p class="desconto">${esc(c.desconto)}</p>
    <h2 class="titulo">${esc(c.titulo)}</h2>
    <p class="regra">${esc(c.regra)}</p>
    <div class="picote" aria-hidden="true"></div>
    <div class="codigo-linha">
      <span class="codigo" aria-label="${c.sem_codigo ? "Como pegar o cupom" : "Código do cupom"}">${esc(c.codigo)}</span>
      ${c.sem_codigo ? "" : `<button type="button" class="copiar" data-codigo="${esc(c.codigo)}" aria-label="Copiar código ${esc(c.codigo)}">Copiar</button>`}
    </div>
    <p class="meta"><span class="${v.urgente ? "urgente" : ""}">${esc(v.texto)}</span>${lojaUrl ? `<a class="loja-link" href="${esc(lojaUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir o site da ${esc(loja.nome)}">${esc(lojaUrl.replace(/^https?:\/\/(www\.)?/, ""))} ↗</a>` : ""}</p>
  </article>`;
}

function renderizar() {
  const termo = busca.value.trim().toLowerCase();
  const visiveis = cupons.filter(c => {
    if (lojaAtiva !== "todas" && c.loja !== lojaAtiva) return false;
    if (!termo) return true;
    const loja = (LOJAS[c.loja] || {}).nome || c.loja;
    return [loja, c.desconto, c.titulo, c.codigo, c.regra].join(" ").toLowerCase().includes(termo);
  });
  grid.innerHTML = visiveis.map(cartao).join("");
  vazio.hidden = visiveis.length > 0;
  resultado.textContent = visiveis.length === 1 ? "1 cupom encontrado" : `${visiveis.length} cupons encontrados`;
}

function mostrarToast(texto) {
  toast.textContent = texto;
  toast.hidden = false;
  toast.classList.add("mostrar");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.classList.remove("mostrar"); toast.hidden = true; }, 2200);
}

grid.addEventListener("click", async e => {
  const botao = e.target.closest(".copiar");
  if (!botao) return;
  const codigo = botao.dataset.codigo;
  try {
    await navigator.clipboard.writeText(codigo);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = codigo; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove();
  }
  const original = botao.textContent;
  botao.textContent = "Copiado";
  setTimeout(() => { botao.textContent = original; }, 1600);
  mostrarToast(`Código ${codigo} copiado`);
});

document.querySelectorAll(".filtro").forEach(b => {
  b.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach(x => { x.classList.remove("ativo"); x.setAttribute("aria-pressed", "false"); });
    b.classList.add("ativo"); b.setAttribute("aria-pressed", "true");
    lojaAtiva = b.dataset.loja;
    renderizar();
  });
  b.setAttribute("aria-pressed", b.classList.contains("ativo") ? "true" : "false");
});
busca.addEventListener("input", renderizar);

function aplicarDados(dados) {
  cupons = (dados.cupons || []).slice().sort((a, b) => (a.validade || "9999").localeCompare(b.validade || "9999"));
  document.getElementById("stat-total").textContent = cupons.length;
  if (dados.atualizado_em) {
    document.getElementById("stat-updated").textContent =
      new Date(dados.atualizado_em + "T00:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  }
  if (cupons.some(c => c.exemplo)) document.getElementById("aviso-exemplo").hidden = false;
  renderizar();
}
function dadosValidos(dados) {
  return dados && Array.isArray(dados.cupons) && dados.cupons.length > 0 && dados.cupons.length <= 500 &&
    dados.cupons.every(c => c && typeof c.codigo === "string" && typeof c.loja === "string" && typeof c.desconto === "string");
}
function lerCache() {
  try { const d = JSON.parse(localStorage.getItem(CHAVE_CACHE)); return dadosValidos(d) ? d : null; }
  catch { return null; }
}
function salvarCache(dados) {
  try { localStorage.setItem(CHAVE_CACHE, JSON.stringify(dados)); } catch { /* sem espaço: segue com o embutido */ }
}

/* 1) Mostra já: último cache offline, senão os dados embutidos no app.
      No APK/WebView (file://) isso garante cupom na tela mesmo sem internet. */
const inicial = lerCache() || (dadosValidos(window.RADAR_CUPONS) ? window.RADAR_CUPONS : null);
if (inicial) aplicarDados(inicial);

/* 2) Busca a versão nova na página pública. Se vier válida, troca na tela
      e salva no cache para a próxima abertura offline. Se falhar (sem
      internet, página fora do ar), ninguém vê erro: fica o que já está. */
(function atualizarRemoto() {
  if (!window.fetch) return;
  const controle = window.AbortController ? new AbortController() : null;
  const timer = controle ? setTimeout(() => controle.abort(), 6000) : null;
  /* ?v= por hora fura o cache do CDN do GitHub Pages sem baixar à toa */
  const url = URL_CUPONS_REMOTA + "?v=" + new Date().toISOString().slice(0, 13);
  fetch(url, { cache: "no-store", signal: controle ? controle.signal : undefined })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(dados => {
      if (!dadosValidos(dados)) return;
      salvarCache(dados);
      aplicarDados(dados);
    })
    .catch(() => { /* offline ou página ainda não publicada: mantém cache/embutido */ })
    .finally(() => { if (timer) clearTimeout(timer); });
})();

/* Intro: 1,8s e sai suave; reduced-motion sai quase na hora */
(function(){
  const intro=document.getElementById("intro"); if(!intro) return;
  const reduzido=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setTimeout(()=>{ intro.classList.add("sair"); setTimeout(()=>intro.remove(), reduzido?50:500); }, reduzido?300:1800);
  intro.addEventListener("click",()=>{ intro.classList.add("sair"); setTimeout(()=>intro.remove(),500); });
})();

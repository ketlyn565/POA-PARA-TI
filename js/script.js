// POA PRA TI — busca ultra inteligente, aba Eventos Agora e detalhes

const campoBusca = document.getElementById("busca");
const filtroCategoria = document.getElementById("categoria");
const filtroRegiao = document.getElementById("regiao");
const filtroPreco = document.getElementById("preco");
const botaoLimpar = document.getElementById("limpar");

const todosOsCards = [...document.querySelectorAll(".evento-card")];
const contador = document.getElementById("contador");
const avisoSemResultados = document.getElementById("semResultados");


// Remove acentos e deixa tudo em minúsculo para a busca não falhar por digitação
function normalizarTexto(texto) {
  return (texto || "")
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}


// BUSCA INTELIGENTE E FLEXÍVEL
function aplicarFiltros() {

  const termoBruto = normalizarTexto(campoBusca.value.trim());
  
  // Ignora conectivos comuns para focar nas palavras-chave da busca
  const palavrasIgnoradas = ["com", "o", "a", "os", "as", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas", "um", "uma", "para", "pra", "e", "que", "os", "as"];
  const palavrasBusca = termoBruto.split(/\s+/).filter(palavra => palavra && !palavrasIgnoradas.includes(palavra));

  const categoriaEscolhida = filtroCategoria.value;
  const regiaoEscolhida = filtroRegiao.value;

  const limitePreco = filtroPreco.value === ""
    ? null
    : Number(filtroPreco.value);

  let quantidadeVisivel = 0;

  todosOsCards.forEach((card) => {

    const conteudoCompleto = normalizarTexto([
      card.dataset.nome,
      card.dataset.descricao,
      card.dataset.categoria,
      card.dataset.regiao,
      card.dataset.endereco,
      card.dataset.tags,
      Number(card.dataset.preco) === 0 ? "gratuito gratis de graca 0" : ""
    ].join(" "));

    const categoriaCard = card.dataset.categoria || "";
    const regiaoCard = card.dataset.regiao || "";
    const valor = Number(card.dataset.preco);

    // Se o usuário digitou algo, verifica se pelo menos uma das palavras importantes combina
    let textoCombina = true;
    if (palavrasBusca.length > 0) {
      textoCombina = palavrasBusca.some(palavra => conteudoCompleto.includes(palavra));
    }

    const categoriaCombina =
      !categoriaEscolhida || categoriaCard === categoriaEscolhida;

    const regiaoCombina =
      !regiaoEscolhida || regiaoCard === regiaoEscolhida;

    const precoCombina =
      limitePreco === null || valor <= limitePreco;

    const deveMostrar =
      textoCombina &&
      categoriaCombina &&
      regiaoCombina &&
      precoCombina;

    card.hidden = !deveMostrar;

    if (deveMostrar) {
      quantidadeVisivel++;
    }

  });

  contador.textContent = quantidadeVisivel === 0
    ? "Nenhuma opção encontrada"
    : quantidadeVisivel === 1
      ? "Encontramos 1 opção pra ti"
      : `Encontramos ${quantidadeVisivel} opções pra ti`;

  avisoSemResultados.hidden = quantidadeVisivel !== 0;
}


// ATUALIZAR FILTROS EM TEMPO REAL
campoBusca.addEventListener("input", aplicarFiltros);

[filtroCategoria, filtroRegiao, filtroPreco].forEach((filtro) => {
  filtro.addEventListener("change", aplicarFiltros);
});


// LIMPAR FILTROS
function limparTodosFiltros() {
  campoBusca.value = "";
  filtroCategoria.value = "";
  filtroRegiao.value = "";
  filtroPreco.value = "";
  aplicarFiltros();
}

botaoLimpar.addEventListener("click", limparTodosFiltros);


// ATALHOS DO CABEÇALHO E HERO ("Eventos agora" vs "Explorar")
function ativarEventosAgora() {
  campoBusca.value = "";
  filtroRegiao.value = "";
  filtroPreco.value = "";
  filtroCategoria.value = "Eventos agora";
  aplicarFiltros();
}

document.getElementById("navEventosAgora").addEventListener("click", ativarEventosAgora);
document.getElementById("heroEventosAgora").addEventListener("click", ativarEventosAgora);

document.getElementById("navExplorar").addEventListener("click", limparTodosFiltros);
document.getElementById("heroExplorar").addEventListener("click", limparTodosFiltros);


// MENU DO CELULAR
const botaoMenu = document.getElementById("menuToggle");
const menu = document.getElementById("menu");

botaoMenu.addEventListener("click", () => {
  menu.classList.toggle("aberto");
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("aberto");
  });
});


// JANELA DE DETALHES (MODAL)
const modal = document.getElementById("modal");
const botaoFechar = document.getElementById("fecharModal");

const tituloModal = document.getElementById("modalTitulo");
const descricaoModal = document.getElementById("modalDescricao");

const categoriaModal = document.getElementById("modalCategoria");
const regiaoModal = document.getElementById("modalRegiao");
const precoModal = document.getElementById("modalPreco");

const enderecoModal = document.getElementById("modalEndereco");
const linkMapa = document.getElementById("rota");


function abrirDetalhes(card) {
  const nome = card.dataset.nome;
  const endereco = card.dataset.endereco;
  const valor = Number(card.dataset.preco);

  tituloModal.textContent = nome;
  descricaoModal.textContent = card.dataset.descricao;

  categoriaModal.textContent = "Categoria: " + card.dataset.categoria;
  regiaoModal.textContent = "Local: " + card.dataset.regiao;

  precoModal.textContent = valor === 0
    ? "Gratuito"
    : "A partir de R$ " + valor.toFixed(2).replace(".", ",");

  enderecoModal.textContent = "Endereço: " + endereco;

  linkMapa.href =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(endereco);

  modal.classList.add("aberto");
  modal.setAttribute("aria-hidden", "false");
  botaoFechar.focus();
}


function fecharDetalhes() {
  modal.classList.remove("aberto");
  modal.setAttribute("aria-hidden", "true");
}


document.getElementById("listaEventos").addEventListener("click", (evento) => {
  const botaoDetalhes = evento.target.closest(".detalhes");
  if (!botaoDetalhes) return;

  const card = botaoDetalhes.closest(".evento-card");
  if (card && !card.hidden) {
    abrirDetalhes(card);
  }
});


botaoFechar.addEventListener("click", fecharDetalhes);

modal.addEventListener("click", (evento) => {
  if (evento.target === modal) {
    fecharDetalhes();
  }
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && modal.classList.contains("aberto")) {
    fecharDetalhes();
  }
});


aplicarFiltros();
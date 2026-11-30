// Vitrine: busca as cartas na API e monta os cartões na tela.

const lista = document.querySelector("#lista-produtos");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-produto");
const filtros = document.querySelector("#filtros");
const campoBusca = document.querySelector("#busca");
const filtroJogo = document.querySelector("#filtro-jogo");

let todos = []; // todas as cartas recebidas da API

// Imagem exibida quando a carta não tem foto (ou o link está quebrado).
const SEM_FOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 350"><rect width="250" height="350" rx="14" fill="#38294f"/><rect x="12" y="12" width="226" height="326" rx="8" fill="none" stroke="#e8b923" stroke-width="3"/><text x="125" y="185" font-family="sans-serif" font-size="20" fill="#bdb4d1" text-anchor="middle">Sem imagem</text></svg>`
  );

// Monta o cartão de uma carta a partir do <template> do index.html.
function criarCartao(produto) {
  const cartao = modelo.content.cloneNode(true); // copia o modelo

  // Usamos textContent para que o texto digitado pelo administrador
  // apareça sempre como texto, nunca como código HTML (proteção contra XSS).
  const foto = cartao.querySelector(".produto-foto");
  foto.src = produto.fotoUrl || SEM_FOTO;
  foto.alt = produto.nome;
  foto.addEventListener("error", () => (foto.src = SEM_FOTO), { once: true });

  cartao.querySelector(".chip-jogo").textContent = produto.jogo;
  cartao.querySelector(".chip-raridade").textContent = produto.raridade;
  cartao.querySelector(".produto-nome").textContent = produto.nome;
  cartao.querySelector(".produto-colecao").textContent = produto.colecao;
  cartao.querySelector(".produto-descricao").textContent = produto.descricao;
  cartao.querySelector(".chip-condicao").textContent = produto.condicao;
  cartao.querySelector(".chip-idioma").textContent = produto.idioma;

  if (produto.primeiraEdicao) {
    const edicao = cartao.querySelector(".chip-edicao");
    edicao.textContent = "1ª edição";
    edicao.hidden = false;
  }

  // Transforma 19.9 em "R$ 19,90".
  cartao.querySelector(".preco").textContent = produto.preco.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const etiqueta = cartao.querySelector(".etiqueta");
  if (produto.quantidade > 0) {
    etiqueta.textContent = produto.quantidade === 1 ? "Última unidade" : `${produto.quantidade} em estoque`;
  } else {
    etiqueta.textContent = "Esgotada";
    etiqueta.classList.add("etiqueta-esgotado");
  }

  return cartao;
}

// Desenha na tela as cartas que passam pela busca e pelo filtro de jogo.
function mostrar() {
  const termo = campoBusca.value.trim().toLowerCase();
  const jogo = filtroJogo.value;

  const visiveis = todos.filter((p) => {
    const textoDaCarta = `${p.nome} ${p.colecao}`.toLowerCase();
    return (!jogo || p.jogo === jogo) && textoDaCarta.includes(termo);
  });

  lista.replaceChildren(); // esvazia antes de montar de novo
  for (const produto of visiveis) {
    lista.append(criarCartao(produto));
  }

  aviso.hidden = visiveis.length > 0;
  if (visiveis.length === 0) {
    aviso.textContent = todos.length === 0 ? "Nenhuma carta cadastrada ainda." : "Nenhuma carta encontrada com esse filtro.";
  }
}

async function carregarProdutos() {
  try {
    const resposta = await fetch("/api/produtos");
    if (!resposta.ok) throw new Error();
    todos = await resposta.json();

    filtros.hidden = todos.length === 0;
    mostrar();
  } catch {
    aviso.textContent = "Não foi possível carregar as cartas. Tente novamente mais tarde.";
  }
}

campoBusca.addEventListener("input", mostrar);
filtroJogo.addEventListener("change", mostrar);

carregarProdutos();

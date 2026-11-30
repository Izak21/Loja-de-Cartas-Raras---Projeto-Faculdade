import { db } from "../src/firebase";

const foto = (nome: string) => `https://picsum.photos/seed/${nome}/500/700`; // imagem de teste: troque pelas fotos reais

const cartas = [
  { nome: "Charizard ex", jogo: "Pokémon", colecao: "Obsidian Flames", raridade: "Ultra Rara", condicao: "NM", idioma: "Inglês", primeiraEdicao: false, descricao: "Carta holográfica em perfeito estado, guardada em sleeve.", preco: 289.9, quantidade: 2, fotoUrl: foto("charizard") },
  { nome: "Pikachu VMAX", jogo: "Pokémon", colecao: "Vivid Voltage", raridade: "Secreta Rara", condicao: "NM", idioma: "Português", primeiraEdicao: false, descricao: "Arte alternativa, sem marcas.", preco: 199.9, quantidade: 3, fotoUrl: foto("pikachu") },
  { nome: "Mew", jogo: "Pokémon", colecao: "Celebrations", raridade: "Holo Rara", condicao: "LP", idioma: "Inglês", primeiraEdicao: false, descricao: "Leve marca na borda inferior.", preco: 79.9, quantidade: 1, fotoUrl: foto("mew") },
  { nome: "Dark Magician", jogo: "Yu-Gi-Oh!", colecao: "Legend of Blue Eyes", raridade: "Secreta Rara", condicao: "LP", idioma: "Português", primeiraEdicao: true, descricao: "Clássico de primeira edição.", preco: 450, quantidade: 1, fotoUrl: foto("darkmagician") },
  { nome: "Blue-Eyes White Dragon", jogo: "Yu-Gi-Oh!", colecao: "Starter Deck Kaiba", raridade: "Ultra Rara", condicao: "NM", idioma: "Inglês", primeiraEdicao: false, descricao: "O dragão lendário de Seto Kaiba.", preco: 120, quantidade: 5, fotoUrl: foto("blueeyes") },
  { nome: "Exodia, o Proibido", jogo: "Yu-Gi-Oh!", colecao: "Legend of Blue Eyes", raridade: "Ultra Rara", condicao: "MP", idioma: "Japonês", primeiraEdicao: false, descricao: "Peça da cabeça, jogada algumas vezes.", preco: 95, quantidade: 0, fotoUrl: foto("exodia") },
];

async function popular() {
  const produtos = db.collection("produtos");
  for (const carta of cartas) {
    const doc = await produtos.add({ ...carta, criadoEm: Date.now() });
    console.log(`Gravada: ${carta.nome} (${doc.id})`);
  }
  console.log("Pronto. Veja a coleção produtos no console do Firebase.");
}

popular().catch((erro) => {
  console.error("Falhou:", erro.message);
  process.exit(1);
});

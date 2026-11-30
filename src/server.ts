import express, { NextFunction, Request, Response } from "express";
import { auth, db } from "./firebase";

const app = express();
const PORTA = 3000;

app.use(express.json()); 
app.use(express.static("public"));

app.get("/", (req,res) => {
  res.redirect("/index.html");
});

const produtos = db.collection("produtos");

interface Produto {
  nome: string;
  jogo: string;
  colecao: string;
  raridade: string;
  condicao: string;
  idioma: string;
  primeiraEdicao: boolean;
  descricao: string;
  preco: number;
  quantidade: number; 
  fotoUrl: string;
}

const JOGOS = ["Pokémon", "Yu-Gi-Oh!"];
const RARIDADES = ["Comum", "Incomum", "Rara", "Holo Rara", "Ultra Rara", "Secreta Rara", "Ilustração Especial"];
const CONDICOES = ["NM", "LP", "MP", "HP", "DMG"];
const IDIOMAS = ["Português", "Inglês", "Japonês", "Espanhol"];

function validar(produto: Produto): string {
  if (typeof produto.nome !== "string" || produto.nome.trim() === "") {
    return "Informe o nome da carta.";
  }
  if (!JOGOS.includes(produto.jogo)) {
    return "Escolha o jogo da carta.";
  }
  if (typeof produto.colecao !== "string" || produto.colecao.trim() === "") {
    return "Informe a coleção.";
  }
  if (!RARIDADES.includes(produto.raridade)) {
    return "Escolha a raridade.";
  }
  if (!CONDICOES.includes(produto.condicao)) {
    return "Escolha a condição.";
  }
  if (!IDIOMAS.includes(produto.idioma)) {
    return "Escolha o idioma.";
  }
  if (typeof produto.primeiraEdicao !== "boolean") {
    return "Informe se é primeira edição.";
  }
  if (typeof produto.descricao !== "string" || produto.descricao.trim() === "") {
    return "Informe a descrição da carta.";
  }
  if (typeof produto.preco !== "number" || !Number.isFinite(produto.preco) || produto.preco < 0) {
    return "Informe um preço válido.";
  }
  if (!Number.isInteger(produto.quantidade) || produto.quantidade < 0) {
    return "Informe uma quantidade válida (número inteiro).";
  }
  if (typeof produto.fotoUrl !== "string" || !produto.fotoUrl.startsWith("http")) {
    return "Informe o link da foto (começando com http).";
  }
  return "";
}

async function autenticar(req: Request, res: Response, next: NextFunction) {
  const cabecalho = req.headers.authorization ?? "";
  const token = cabecalho.replace("Bearer ", "");

  try {
    await auth.verifyIdToken(token);
    next();
  } catch {
    res.status(401).json({ erro: "Você precisa estar logado." });
  }
}

function lerCorpo(corpo: Partial<Produto> | undefined): Produto {
  const { nome, jogo, colecao, raridade, condicao, idioma, primeiraEdicao, descricao, preco, quantidade, fotoUrl } =
    (corpo ?? {}) as Produto;
  return { nome, jogo, colecao, raridade, condicao, idioma, primeiraEdicao, descricao, preco, quantidade, fotoUrl };
}

app.get("/api/produtos", async (_req, res) => {
  const resultado = await produtos.orderBy("criadoEm", "desc").get();
  const lista = resultado.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  res.json(lista);
});

app.get("/api/produtos/:id", async (req, res) => {
  const doc = await produtos.doc(req.params.id).get();
  if (!doc.exists) {
    res.status(404).json({ erro: "Carta não encontrada." });
    return;
  }
  res.json({ id: doc.id, ...doc.data() });
});

app.post("/api/produtos", autenticar, async (req, res) => {
  const produto = lerCorpo(req.body);

  const erro = validar(produto);
  if (erro) {
    res.status(400).json({ erro }); 
    return;
  }

  const doc = await produtos.add({ ...produto, criadoEm: Date.now() });
  res.status(201).json({ id: doc.id, ...produto }); 
});

app.put("/api/produtos/:id", autenticar, async (req, res) => {
  const referencia = produtos.doc(req.params.id as string);
  if (!(await referencia.get()).exists) {
    res.status(404).json({ erro: "Carta não encontrada." });
    return;
  }

  const produto = lerCorpo(req.body);
  const erro = validar(produto);
  if (erro) {
    res.status(400).json({ erro });
    return;
  }

  await referencia.update({ ...produto });
  res.json({ id: referencia.id, ...produto });
});

app.delete("/api/produtos/:id", autenticar, async (req, res) => {
  const referencia = produtos.doc(req.params.id as string);
  if (!(await referencia.get()).exists) {
    res.status(404).json({ erro: "Carta não encontrada." });
    return;
  }

  await referencia.delete();
  res.status(204).end(); 
});

app.use((erro: { status?: number; message?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (erro.status === 400) {
    res.status(400).json({ erro: "JSON inválido." });
    return;
  }
  console.error(erro);
  res.status(500).json({ erro: "Erro no servidor. Tente novamente." });
});

app.listen(PORTA, (erro) => {
  if (erro) {
    console.error(`Não foi possível iniciar: a porta ${PORTA} já está em uso.`);
    process.exit(1);
  }
  console.log(`Loja rodando em http://localhost:${PORTA}`);
});

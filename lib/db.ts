import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { DB } from "./types";
import { TAGS, corTag } from "./data";

// Caminho resolvido a partir da raiz do projeto (process.cwd()).
export const DB_PATH = path.join(process.cwd(), "data", "financas.json");
const TMP_PATH = `${DB_PATH}.tmp`;

// Seed inicial: reconstrói os números que estavam mockados em lib/data.ts.
// Saldo inicial de R$ 4.000 a partir de 01/01/2026.
const DEFAULT_DB: DB = {
  version: 1,
  settings: { saldoInicial: 4000, dataReferencia: "2026-01-01", fontSize: 14, limiteAmarelo: 600, diasPrevisao: 30 },
  entries: [
    {
      id: "seed_salario",
      descricao: "salário",
      valor: 6317.23,
      tipo: "entrada",
      tag: "salário",
      recorrencia: { tipo: "mensal", intervalo: 1, inicio: "2026-01-05", diaDoMes: 5, fim: { tipo: "infinita" } },
    },
    {
      id: "seed_fixa_1200",
      descricao: "despesa fixa",
      valor: 1200,
      tipo: "saida",
      tag: "boletos",
      recorrencia: { tipo: "mensal", intervalo: 1, inicio: "2026-01-06", diaDoMes: 6, fim: { tipo: "infinita" } },
    },
    {
      id: "seed_fixa_850",
      descricao: "despesa fixa",
      valor: 850.59,
      tipo: "saida",
      tag: "boletos",
      recorrencia: { tipo: "mensal", intervalo: 1, inicio: "2026-01-10", diaDoMes: 10, fim: { tipo: "infinita" } },
    },
    {
      id: "seed_fixa_845",
      descricao: "despesa fixa",
      valor: 845,
      tipo: "saida",
      tag: "boletos",
      recorrencia: { tipo: "mensal", intervalo: 1, inicio: "2026-01-15", diaDoMes: 15, fim: { tipo: "infinita" } },
    },
    {
      id: "seed_cartao",
      descricao: "fatura do cartão",
      valor: 1029.65,
      tipo: "cartao",
      tag: "cartão de crédito",
      recorrencia: { tipo: "mensal", intervalo: 1, inicio: "2026-01-08", diaDoMes: 8, fim: { tipo: "infinita" } },
    },
    {
      id: "seed_economia",
      descricao: "reserva mensal",
      valor: 500,
      tipo: "economia",
      tag: "reserva",
      caixinhaId: "cx_padrao",
      sentido: "aporte",
      recorrencia: { tipo: "mensal", intervalo: 1, inicio: "2026-01-25", diaDoMes: 25, fim: { tipo: "infinita" } },
    },
  ],
  gastosVariaveis: [
    { id: "gv_lazer", descricao: "lazer", valor: 200 },
    { id: "gv_mercado", descricao: "mercado", valor: 1000 },
    { id: "gv_gasolina", descricao: "gasolina", valor: 300 },
    { id: "gv_farmacia", descricao: "farmácia", valor: 100 },
    { id: "gv_unhas", descricao: "unhas", valor: 80 },
    { id: "gv_sobrancelha", descricao: "sobrancelha", valor: 80 },
    { id: "gv_cabelo", descricao: "cabelo", valor: 40 },
    { id: "gv_depilacao", descricao: "depilação", valor: 120 },
  ],
  tags: TAGS.map((t) => ({ nome: t.nome, cor: t.cor })),
  perfil: { nome: "Jean" },
  caixinhas: [{ id: "cx_padrao", nome: "economias" }],
};

async function fileExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

// Garante que data/financas.json exista; se não, grava o seed.
export async function ensureDb(): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  if (!(await fileExists(DB_PATH))) {
    await writeDb(DEFAULT_DB);
  }
}

export async function readDb(): Promise<DB> {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, "utf8");
  const db = JSON.parse(raw) as DB;
  // preenche preferências novas em bancos antigos
  db.settings = { fontSize: 14, limiteAmarelo: 600, diasPrevisao: 30, ...db.settings };
  db.gastosVariaveis ??= [];
  if (!db.tags) {
    // migração: tags padrão + quaisquer tags já usadas nos lançamentos
    const nomes = new Set(TAGS.map((t) => t.nome));
    for (const e of db.entries) if (e.tag && !nomes.has(e.tag)) nomes.add(e.tag);
    db.tags = Array.from(nomes).map((nome) => {
      const padrao = TAGS.find((t) => t.nome === nome);
      return { nome, cor: padrao?.cor ?? corTag(nome) };
    });
  }
  db.perfil ??= { nome: "Jean" };
  // migração: toda economia passa a pertencer a uma caixinha. Lançamentos
  // antigos sem vínculo vão para a caixinha padrão "economias".
  db.caixinhas ??= [];
  let precisouPadrao = false;
  for (const e of db.entries) {
    if (e.tipo === "economia" && !e.caixinhaId) {
      e.caixinhaId = "cx_padrao";
      precisouPadrao = true;
    }
  }
  if (precisouPadrao && !db.caixinhas.some((c) => c.id === "cx_padrao")) {
    db.caixinhas.push({ id: "cx_padrao", nome: "economias" });
  }
  return db;
}

// Escrita atômica: grava num .tmp e renomeia por cima do original.
export async function writeDb(db: DB): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(TMP_PATH, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(TMP_PATH, DB_PATH);
}

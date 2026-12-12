"use server";

import { revalidatePath } from "next/cache";
import { readDb, writeDb } from "./db";
import { scheduleIndex, shiftISO } from "./calc";
import type { Entry, FimRecorrencia, GastoVariavel, Recorrencia, TipoLancamento, TipoRecorrencia } from "./types";

const TIPOS: TipoLancamento[] = ["entrada", "saida", "diario", "economia", "cartao"];
const TIPOS_REC: TipoRecorrencia[] = ["unica", "diaria", "semanal", "mensal", "anual"];

// "1.234,56" ou "1234.56" -> 1234.56
function parseValor(raw: string): number {
  const s = (raw ?? "").trim();
  if (!s) return NaN;
  const semMilhar = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
  return Number(semMilhar);
}

function revalidateAll() {
  for (const p of ["/", "/saldos", "/totais", "/horizonte", "/hoje", "/adicionar", "/tags", "/menu", "/configuracoes", "/orcamento"]) {
    revalidatePath(p);
  }
}

// Valida e monta os campos de um lançamento a partir do formulário.
function parseEntryFields(formData: FormData):
  | Pick<Entry, "descricao" | "valor" | "tipo" | "tag" | "recorrencia">
  | null {
  const descricao = String(formData.get("descricao") ?? "").trim();
  const valor = parseValor(String(formData.get("valor") ?? ""));
  const tipo = String(formData.get("tipo") ?? "") as TipoLancamento;
  const tag = String(formData.get("tag") ?? "").trim() || undefined;

  const recTipo = String(formData.get("recTipo") ?? "") as TipoRecorrencia;
  const intervalo = Math.max(1, Number(formData.get("intervalo") ?? 1) || 1);
  const inicio = String(formData.get("inicio") ?? "").trim();
  const diaDoMesRaw = String(formData.get("diaDoMes") ?? "").trim();

  const fimTipo = String(formData.get("fimTipo") ?? "infinita");
  const parcelas = Number(formData.get("parcelas") ?? 0);
  const fimData = String(formData.get("fimData") ?? "").trim();

  if (!descricao || !Number.isFinite(valor) || valor <= 0) return null;
  if (!TIPOS.includes(tipo)) return null;
  if (!TIPOS_REC.includes(recTipo)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(inicio)) return null;

  let fim: FimRecorrencia = { tipo: "infinita" };
  if (fimTipo === "parcelas") {
    if (!Number.isFinite(parcelas) || parcelas < 1) return null;
    fim = { tipo: "parcelas", parcelas: Math.floor(parcelas) };
  } else if (fimTipo === "data") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fimData)) return null;
    fim = { tipo: "data", data: fimData };
  }

  const recorrencia: Recorrencia = { tipo: recTipo, intervalo, inicio, fim };
  if (recTipo === "mensal" && diaDoMesRaw) {
    const dia = Number(diaDoMesRaw);
    if (Number.isFinite(dia) && dia >= 1 && dia <= 31) recorrencia.diaDoMes = Math.floor(dia);
  }

  return { descricao, valor, tipo, tag, recorrencia };
}

export async function createEntry(formData: FormData): Promise<void> {
  const fields = parseEntryFields(formData);
  if (!fields) return;

  const entry: Entry = {
    id: `lanc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...fields,
  };

  const db = await readDb();
  db.entries.push(entry);
  await writeDb(db);
  revalidateAll();
}

// Edita um lançamento existente (mantém o id; reescreve os campos do form).
export async function updateEntry(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const fields = parseEntryFields(formData);
  if (!fields) return;

  const db = await readDb();
  const i = db.entries.findIndex((e) => e.id === id);
  if (i === -1) return;
  // preserva exceções (ocorrências já excluídas pontualmente) do lançamento original
  const anteriores = db.entries[i].recorrencia.excecoes;
  const recorrencia = { ...fields.recorrencia, excecoes: anteriores };
  db.entries[i] = { ...db.entries[i], ...fields, recorrencia };
  await writeDb(db);
  revalidateAll();
}

// Exclui apenas a ocorrência de `dataISO`, mantendo a recorrência para as demais.
export async function deleteOccurrence(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const dataISO = String(formData.get("data") ?? "").trim();
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(dataISO)) return;

  const db = await readDb();
  const i = db.entries.findIndex((e) => e.id === id);
  if (i === -1) return;
  const rec = db.entries[i].recorrencia;

  // Registra a data como exceção: ela deixa de ocorrer, as demais permanecem.
  const excecoes = Array.from(new Set([...(rec.excecoes ?? []), dataISO]));
  db.entries[i] = { ...db.entries[i], recorrencia: { ...rec, excecoes } };
  await writeDb(db);
  revalidateAll();
}

// Exclui a ocorrência de `dataISO` e todas as seguintes. Se não houver
// ocorrências anteriores, remove o lançamento inteiro do banco.
export async function deleteOccurrenceAndFuture(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const dataISO = String(formData.get("data") ?? "").trim();
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(dataISO)) return;

  const db = await readDb();
  const i = db.entries.findIndex((e) => e.id === id);
  if (i === -1) return;
  const entry = db.entries[i];
  const rec = entry.recorrencia;

  // Se a data é o próprio início (ou é lançamento único), não sobra nada antes:
  // remove o lançamento inteiro.
  if (rec.tipo === "unica" || rec.inicio >= dataISO) {
    db.entries.splice(i, 1);
    await writeDb(db);
    revalidateAll();
    return;
  }

  // Caso geral: corta a recorrência logo antes da data informada.
  const limite = shiftISO(dataISO, -1);
  let fim: FimRecorrencia;
  if (rec.fim.tipo === "parcelas") {
    const idx = scheduleIndex(rec, dataISO);
    const parcelas = idx >= 0 ? idx : rec.fim.parcelas;
    if (parcelas <= 0) {
      db.entries.splice(i, 1);
      await writeDb(db);
      revalidateAll();
      return;
    }
    fim = { tipo: "parcelas", parcelas };
  } else {
    // infinita ou com data final: encerra na véspera da data informada
    fim = { tipo: "data", data: limite };
  }

  db.entries[i] = { ...entry, recorrencia: { ...rec, fim } };
  await writeDb(db);
  revalidateAll();
}

export async function deleteEntry(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const db = await readDb();
  db.entries = db.entries.filter((e) => e.id !== id);
  await writeDb(db);
  revalidateAll();
}

export async function updateSettings(formData: FormData): Promise<void> {
  const db = await readDb();
  const settings = { ...db.settings };

  // cada formulário envia só os campos que edita
  const saldoRaw = formData.get("saldoInicial");
  if (saldoRaw !== null) {
    const saldoInicial = parseValor(String(saldoRaw));
    const dataReferencia = String(formData.get("dataReferencia") ?? "").trim();
    if (!Number.isFinite(saldoInicial) || !/^\d{4}-\d{2}-\d{2}$/.test(dataReferencia)) return;
    settings.saldoInicial = saldoInicial;
    settings.dataReferencia = dataReferencia;
  }

  const fontSizeRaw = formData.get("fontSize");
  if (fontSizeRaw !== null) {
    const fontSize = Number(fontSizeRaw);
    if (!Number.isFinite(fontSize)) return;
    settings.fontSize = Math.min(24, Math.max(11, Math.round(fontSize * 2) / 2));
  }

  const limiteRaw = formData.get("limiteAmarelo");
  if (limiteRaw !== null) {
    const limite = parseValor(String(limiteRaw));
    if (!Number.isFinite(limite) || limite < 0) return;
    settings.limiteAmarelo = limite;
  }

  db.settings = settings;
  await writeDb(db);
  revalidateAll();
}

// --- Gastos variáveis mensais (base da previsão diária) ---------------------

function parseGastoFields(formData: FormData): Pick<GastoVariavel, "descricao" | "valor" | "tag"> | null {
  const descricao = String(formData.get("descricao") ?? "").trim();
  const valor = parseValor(String(formData.get("valor") ?? ""));
  const tag = String(formData.get("tag") ?? "").trim() || undefined;
  if (!descricao || !Number.isFinite(valor) || valor <= 0) return null;
  return { descricao, valor, tag };
}

export async function createGastoVariavel(formData: FormData): Promise<void> {
  const fields = parseGastoFields(formData);
  if (!fields) return;
  const db = await readDb();
  db.gastosVariaveis.push({
    id: `gv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    ...fields,
  });
  await writeDb(db);
  revalidateAll();
}

export async function updateGastoVariavel(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const fields = parseGastoFields(formData);
  if (!fields) return;
  const db = await readDb();
  const i = db.gastosVariaveis.findIndex((g) => g.id === id);
  if (i === -1) return;
  db.gastosVariaveis[i] = { ...db.gastosVariaveis[i], ...fields };
  await writeDb(db);
  revalidateAll();
}

export async function deleteGastoVariavel(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const db = await readDb();
  db.gastosVariaveis = db.gastosVariaveis.filter((g) => g.id !== id);
  await writeDb(db);
  revalidateAll();
}

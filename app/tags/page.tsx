import { readDb } from "@/lib/db";
import { occurrencesOf, toISO } from "@/lib/calc";
import { MESES_FULL, corTag } from "@/lib/data";
import type { TipoLancamento } from "@/lib/types";
import TagsView, { type TagMovimento, type TagRow } from "@/components/TagsView";

export const dynamic = "force-dynamic";

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;

export default async function TagsPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const sp = await searchParams;
  const hoje = new Date();

  let ano = hoje.getFullYear();
  let mes0 = hoje.getMonth();
  if (sp.mes && YM.test(sp.mes)) {
    const [a, m] = sp.mes.split("-").map(Number);
    ano = a;
    mes0 = m - 1;
  }

  const db = await readDb();
  const inicioISO = toISO(new Date(ano, mes0, 1));
  const fimISO = toISO(new Date(ano, mes0 + 1, 0));

  // Lançamentos do mês agrupados por tag (ocorrências reais da recorrência).
  const movimentos: Record<string, TagMovimento[]> = {};
  const totais = new Map<string, { total: number; count: number }>();
  for (const entry of db.entries) {
    for (const oc of occurrencesOf(entry, inicioISO, fimISO)) {
      const chave = oc.tag ?? "";
      (movimentos[chave] ??= []).push({
        id: oc.entryId,
        data: oc.data,
        tipo: oc.tipo as TipoLancamento,
        descricao: oc.descricao,
        valor: oc.valor,
        tag: oc.tag,
        caixinhaId: oc.caixinhaId,
        sentido: oc.sentido,
        recorrencia: oc.recorrencia,
      });
      const t = totais.get(chave) ?? { total: 0, count: 0 };
      t.total += oc.tipo === "entrada" ? oc.valor : -oc.valor;
      t.count += 1;
      totais.set(chave, t);
    }
  }

  // ordem: tags cadastradas (ordem de criação) + tags usadas fora do cadastro
  const nomes = db.tags.map((t) => t.nome);
  const vistos = new Set(nomes);
  for (const chave of Object.keys(movimentos)) {
    if (chave && !vistos.has(chave)) {
      nomes.push(chave);
      vistos.add(chave);
    }
  }

  const corDe = (nome: string) =>
    db.tags.find((t) => t.nome === nome)?.cor ?? corTag(nome);

  const rows: TagRow[] = nomes.map((nome) => {
    const t = totais.get(nome) ?? { total: 0, count: 0 };
    return { nome, cor: corDe(nome), total: t.total, count: t.count };
  });

  // ordena por valor do mês (maior total absoluto primeiro); tags sem
  // movimento no mês caem para o fim.
  rows.sort((a, b) => Math.abs(b.total) - Math.abs(a.total));

  // "sem tag" só aparece quando há lançamentos soltos no mês
  const semTag = totais.get("");
  if (semTag && semTag.count > 0) {
    rows.push({ nome: "", cor: "#d4d4d4", total: semTag.total, count: semTag.count });
  }

  // movimentos mais recentes primeiro dentro de cada tag
  for (const chave of Object.keys(movimentos)) {
    movimentos[chave].sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
  }

  return (
    <TagsView
      mesLabel={`${MESES_FULL[mes0]}/${ano}`}
      mesAtual={`${ano}-${String(mes0 + 1).padStart(2, "0")}`}
      rows={rows}
      movimentos={movimentos}
    />
  );
}

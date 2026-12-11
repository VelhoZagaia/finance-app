import { readDb } from "@/lib/db";
import { ledgerFor, groupByMonth, occurrencesOf, todayISO, toISO } from "@/lib/calc";
import { brl, MESES } from "@/lib/data";
import type { TipoLancamento } from "@/lib/types";
import SaldosTable, { type CardData, type GrupoData } from "@/components/SaldosTable";

export const dynamic = "force-dynamic";

// Saldo até o fim do mês atual e dos 2 meses anteriores.
function fimDoMesAtualISO(): string {
  const hoje = new Date();
  return toISO(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0));
}

export default async function SaldosPage() {
  const db = await readDb();
  const hoje = new Date();
  const to = fimDoMesAtualISO();
  const ledger = ledgerFor(db, to);

  // últimos 3 meses (incluindo o atual)
  const all = groupByMonth(ledger);
  const corte = new Date(hoje.getFullYear(), hoje.getMonth() - 2, 1);
  const meses = all.filter(
    (m) => new Date(m.ano, m.mes, 1).getTime() >= corte.getTime(),
  );

  // Detalhes por dia+tipo (para o drawer): todas as ocorrências do período.
  const detalhes: Record<string, CardData[]> = {};
  for (const entry of db.entries) {
    for (const oc of occurrencesOf(entry, ledger.from, ledger.to)) {
      const chave = `${oc.data}|${oc.tipo}`;
      (detalhes[chave] ??= []).push({
        id: oc.entryId,
        data: oc.data,
        tipo: oc.tipo as TipoLancamento,
        descricao: oc.descricao,
        valor: oc.valor,
        tag: oc.tag,
        recorrencia: oc.recorrencia,
      });
    }
  }

  // Cada linha precisa do ISO; groupByMonth só entrega o dia, então reconstruímos.
  const grupos: GrupoData[] = meses.map((m) => ({
    key: `${m.ano}-${m.mes}`,
    mesLabel: `${MESES[m.mes]}/${String(m.ano).slice(2)}`,
    rows: m.rows.map((r) => ({
      ...r,
      iso: toISO(new Date(m.ano, m.mes, r.dia)),
    })),
    total: m.total,
  }));

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <h1 className="page-title" style={{ margin: 0 }}>saldos</h1>
        <span className="range-pill">
          {MESES[meses[0]?.mes ?? hoje.getMonth()]}/{meses[0]?.ano ?? hoje.getFullYear()} – {MESES[hoje.getMonth()]}/{hoje.getFullYear()}
        </span>
      </div>

      <SaldosTable grupos={grupos} detalhes={detalhes} />

      <p className="muted" style={{ marginTop: 16, fontSize: 12 }}>
        clique em um valor para ver, editar ou excluir os lançamentos do dia · saldo inicial {brl(db.settings.saldoInicial)} a partir de {db.settings.dataReferencia} · hoje: {todayISO()}
      </p>
    </div>
  );
}

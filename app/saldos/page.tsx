import { readDb } from "@/lib/db";
import { ledgerFor, groupByMonth, occurrencesOf, todayISO, toISO, previsaoDiaria } from "@/lib/calc";
import { brl, MESES, MESES_FULL } from "@/lib/data";
import type { TipoLancamento } from "@/lib/types";
import SaldosTable, { type CardData, type GrupoData } from "@/components/SaldosTable";
import RangePicker from "@/components/RangePicker";

export const dynamic = "force-dynamic";

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_MESES = 36;

type AnoMes = { ano: number; mes: number }; // mes 1-12

function parseYM(raw: string | undefined): AnoMes | null {
  if (!raw || !YM.test(raw)) return null;
  const [ano, mes] = raw.split("-").map(Number);
  return { ano, mes };
}

function ym(ano: number, mes: number): AnoMes {
  const total = ano * 12 + (mes - 1);
  return { ano: Math.floor(total / 12), mes: (((total % 12) + 12) % 12) + 1 };
}

function toYMStr(a: AnoMes): string {
  return `${a.ano}-${String(a.mes).padStart(2, "0")}`;
}

export default async function SaldosPage({
  searchParams,
}: {
  searchParams: Promise<{ de?: string; ate?: string }>;
}) {
  const sp = await searchParams;
  const hoje = new Date();
  const atual: AnoMes = { ano: hoje.getFullYear(), mes: hoje.getMonth() + 1 };

  // ao clicar na aba Saldos (sem parâmetros), início e fim ficam no mês atual.
  // a faixa só muda quando o usuário escolhe outra no seletor (pílula).
  let de = parseYM(sp.de) ?? atual;
  let ate = parseYM(sp.ate) ?? atual;
  if (de.ano * 12 + de.mes > ate.ano * 12 + ate.mes) [de, ate] = [ate, de];

  // janela máxima de 36 meses, contada a partir do fim
  const minDe = ym(ate.ano, ate.mes - (MAX_MESES - 1));
  if (de.ano * 12 + de.mes < minDe.ano * 12 + minDe.mes) de = minDe;

  const db = await readDb();
  const inicio = new Date(de.ano, de.mes - 1, 1);
  const fim = new Date(ate.ano, ate.mes, 0);
  const ledger = ledgerFor(db, toISO(fim), toISO(inicio));

  // groupByMonth devolve todos os meses da faixa; dias sem lançamento viram linhas zero.
  const meses = groupByMonth(ledger);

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
        caixinhaId: oc.caixinhaId,
        sentido: oc.sentido,
        recorrencia: oc.recorrencia,
      });
    }
  }

  // groupByMonth usa `mes` 0-11.
  const grupos: GrupoData[] = meses.map((m) => ({
    key: `${m.ano}-${m.mes}`,
    mesLabel: `${MESES_FULL[m.mes]} de ${m.ano}`,
    rows: m.rows.map((r) => ({
      ...r,
      iso: toISO(new Date(m.ano, m.mes, r.dia)),
    })),

    total: m.total,
  }));

  const faixaLabel = `${MESES[de.mes - 1]}/${String(de.ano).slice(2)} – ${MESES[ate.mes - 1]}/${String(ate.ano).slice(2)}`;
  const previsao = previsaoDiaria(db.gastosVariaveis, db.settings.diasPrevisao);

  return (
    <div>
      <div className="saldos-toolbar">
        <h1 className="page-title">saldos</h1>
        <RangePicker label={faixaLabel} de={toYMStr(de)} ate={toYMStr(ate)} />
      </div>

      <SaldosTable
        grupos={grupos}
        detalhes={detalhes}
        limite={db.settings.limiteAmarelo}
        previsaoDiaria={previsao}
        hojeISO={todayISO()}
      />

      <p className="muted" style={{ marginTop: 16, fontSize: 12 }}>
        clique em um valor para ver, editar ou excluir os lançamentos do dia · saldo inicial {brl(db.settings.saldoInicial)} a partir de {db.settings.dataReferencia} . https://github.com/VelhoZagaia/finance-app
      </p>
    </div>
  );
}

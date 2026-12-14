import { readDb } from "@/lib/db";
import { ledgerFor, groupByMonth, daysInMonth, toISO, previsaoDiaria, occurrencesOf } from "@/lib/calc";
import { MESES_FULL } from "@/lib/data";
import type { TipoLancamento } from "@/lib/types";
import TotaisView, { type Movimento } from "@/components/TotaisView";

export const dynamic = "force-dynamic";

const YM = /^\d{4}-(0[1-9]|1[0-2])$/;

export default async function TotaisPage({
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
  const inicio = new Date(ano, mes0, 1);
  const fim = new Date(ano, mes0 + 1, 0);
  const ledger = ledgerFor(db, toISO(fim), toISO(inicio));
  const mes = groupByMonth(ledger).find((m) => m.ano === ano && m.mes === mes0);

  const total = mes?.total ?? {
    entradas: 0, saidas: 0, diarios: 0, economias: 0, cartao: 0, saldo: db.settings.saldoInicial,
  };

  const diasNoMes = daysInMonth(ano, mes0);
  const mesIdx = ano * 12 + mes0;
  const atualIdx = hoje.getFullYear() * 12 + hoje.getMonth();
  // dias corridos até agora no mês e dias restantes (previsão):
  // futuro -> mês inteiro restante; passado -> nenhum dia restante; atual -> o que falta.
  let diasCorridos: number;
  let diasRestantes: number;
  if (mesIdx > atualIdx) {
    diasCorridos = 0;
    diasRestantes = diasNoMes;
  } else if (mesIdx === atualIdx) {
    diasCorridos = hoje.getDate();
    diasRestantes = diasNoMes - hoje.getDate();
  } else {
    diasCorridos = diasNoMes;
    diasRestantes = 0;
  }
  const valorDiario = previsaoDiaria(db.gastosVariaveis, db.settings.diasPrevisao);
  const previsto = diasRestantes * valorDiario;

  // Lançamentos individuais do mês (para o drawer "ver todas").
  const inicioISO = toISO(inicio);
  const fimISO = toISO(fim);
  const movimentos: Movimento[] = [];
  for (const entry of db.entries) {
    for (const oc of occurrencesOf(entry, inicioISO, fimISO)) {
      movimentos.push({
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
  movimentos.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));

  return (
    <TotaisView
      mesLabel={`${MESES_FULL[mes0]}/${ano}`}
      mesAtual={`${ano}-${String(mes0 + 1).padStart(2, "0")}`}
      total={total}
      diasCorridos={diasCorridos}
      diasNoMes={diasNoMes}
      diasRestantes={diasRestantes}
      valorDiario={valorDiario}
      previsto={previsto}
      movimentos={movimentos}
    />
  );
}

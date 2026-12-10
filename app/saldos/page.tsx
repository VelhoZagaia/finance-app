import { SALDOS_RECENT, brl, saldoClass, MESES } from "@/lib/data";

export default function SaldosPage() {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <h1 className="page-title" style={{ margin: 0 }}>saldos</h1>
        <button className="range-pill">jan/2026 – dez/2026 <span style={{ color: "var(--text-muted)" }}>▾</span></button>
      </div>

      <div className="card" style={{ padding: "12px 20px" }}>
        <table className="saldos">
          <thead>
            <tr>
              <th>dia</th>
              <th>entradas</th>
              <th>saídas</th>
              <th>diários</th>
              <th>economias</th>
              <th>cartão</th>
              <th>saldos</th>
            </tr>
          </thead>
          <tbody>
            {SALDOS_RECENT.map((m) => (
              <SaldosGroup key={`${m.ano}-${m.mes}`} mesLabel={`${MESES[m.mes]}/${String(m.ano).slice(2)}`} rows={m.rows} total={m.total} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SaldosGroup({ mesLabel, rows, total }: {
  mesLabel: string;
  rows: { dia: number; entradas: number; saidas: number; diarios: number; economias: number; cartao: number; saldo: number }[];
  total: { entradas: number; saidas: number; diarios: number; economias: number; cartao: number; saldo: number };
}) {
  return (
    <>
      <tr className="month-head"><td colSpan={7}>{mesLabel}</td></tr>
      {rows.map((r) => {
        const cls = saldoClass(r.saldo);
        return (
          <tr key={r.dia}>
            <td>{r.dia}</td>
            <td className={r.entradas ? "pos" : "num"}>{r.entradas ? brl(r.entradas) : "—"}</td>
            <td className={r.saidas ? "neg" : "num"}>{r.saidas ? brl(r.saidas) : "—"}</td>
            <td className={r.diarios ? "num" : "num"}>{r.diarios ? brl(r.diarios) : "—"}</td>
            <td className={r.economias ? "num" : "num"}>{r.economias ? brl(r.economias) : "—"}</td>
            <td className={r.cartao ? "num" : "num"}>{r.cartao ? brl(r.cartao) : "—"}</td>
            <td className={cls}>{brl(r.saldo)}</td>
          </tr>
        );
      })}
      <tr className="total-row">
        <td>total</td>
        <td className="pos">{brl(total.entradas)}</td>
        <td className="neg">{brl(total.saidas)}</td>
        <td>{brl(total.diarios)}</td>
        <td>{brl(total.economias)}</td>
        <td>{brl(total.cartao)}</td>
        <td className={saldoClass(total.saldo)}>{brl(total.saldo)}</td>
      </tr>
    </>
  );
}

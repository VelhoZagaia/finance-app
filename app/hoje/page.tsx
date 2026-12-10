import { HOJE, brl, saldoClass } from "@/lib/data";

export default function HojePage() {
  const h = HOJE;
  const saldoDia = h.movimentos.reduce((a, m) => a + m.val, 0);
  return (
    <div>
      <h1 className="page-title">hoje</h1>
      <div className="today-wrap">
        <div className="today-card">
          <div className="day">{h.mes}</div>
          <div className="num">{h.dia}</div>
          <div className="month">{h.ano}</div>
        </div>
        <div className="today-list">
          <div className="today-row">
            <span className="desc" style={{ color: "var(--text-soft)" }}>saldo do dia</span>
            <span className={`val ${saldoClass(saldoDia)}`} style={saldoClass(saldoDia) === "neg" ? { color: "var(--red)" } : { color: "var(--green)" }}>
              {brl(saldoDia)}
            </span>
          </div>
          {h.movimentos.map((m, i) => (
            <div className="today-row" key={i}>
              <span className="desc">{m.desc}</span>
              <span className="val" style={{ color: m.val < 0 ? "var(--red)" : "var(--green)" }}>{brl(m.val)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

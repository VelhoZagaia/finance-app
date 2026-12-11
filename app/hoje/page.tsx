import { readDb } from "@/lib/db";
import { todaySummary } from "@/lib/calc";
import { brl, saldoClass, MESES_FULL } from "@/lib/data";
import TipoIcon from "@/components/TipoIcon";

export const dynamic = "force-dynamic";

export default async function HojePage() {
  const db = await readDb();
  const resumo = todaySummary(db.entries, db.settings);
  const d = new Date(resumo.iso + "T00:00:00");

  return (
    <div>
      <h1 className="page-title page-title-shifted">hoje</h1>
      <div className="today-wrap">
        <div className="today-card">
          <div className="day">{MESES_FULL[d.getMonth()]}</div>
          <div className="num">{d.getDate()}</div>
          <div className="month">{d.getFullYear()}</div>
        </div>
        <div className="today-list">
          <div className="today-row">
            <span className="desc" style={{ color: "var(--text-soft)" }}>saldo do dia</span>
            <span className="val" style={{ color: resumo.saldoDia < 0 ? "var(--red)" : "var(--green)" }}>
              {brl(resumo.saldoDia)}
            </span>
          </div>
          <div className="today-row">
            <span className="desc" style={{ color: "var(--text-soft)" }}>saldo acumulado</span>
            <span className={`val ${saldoClass(resumo.saldoAcumulado)}`} style={{ color: resumo.saldoAcumulado < 0 ? "var(--red)" : "var(--green)" }}>
              {brl(resumo.saldoAcumulado)}
            </span>
          </div>
          {resumo.movimentos.length === 0 && (
            <div className="today-row">
              <span className="desc muted">sem movimentos hoje</span>
            </div>
          )}
          {resumo.movimentos.map((m, i) => {
            const sinal = m.tipo === "entrada" ? 1 : -1;
            return (
              <div className="today-row" key={i}>
                <span className="desc" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <TipoIcon tipo={m.tipo} size={15} />
                  {m.descricao}
                </span>
                <span className="val" style={{ color: sinal > 0 ? "var(--green)" : "var(--red)" }}>
                  {brl(sinal * m.valor)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

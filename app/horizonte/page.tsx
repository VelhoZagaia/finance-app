import { readDb } from "@/lib/db";
import { projectHorizonte, todayISO } from "@/lib/calc";
import { k } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HorizontePage() {
  const db = await readDb();
  const hoje = todayISO();
  const { meses, dias, matriz } = projectHorizonte(db.entries, db.settings, hoje, 12, 28);

  return (
    <div>
      <h1 className="page-title">horizonte de saldos</h1>
      <div className="horizonte-wrap">
        <table className="horizonte">
          <thead>
            <tr>
              <th>dia</th>
              {meses.map((m) => (
                <th key={m}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dias.map((d, i) => (
              <tr key={d}>
                <td>{d}</td>
                {matriz[i].map((v, j) => (
                  <td key={j} className={v > 0 ? "pos" : "zero"}>{k(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ marginTop: 16, fontSize: 12 }}>
        projeção a partir de {hoje} · valores em milhares (K) · células verdes indicam saldo positivo.
      </p>
    </div>
  );
}

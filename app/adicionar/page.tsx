import EntryForm from "@/components/EntryForm";
import { readDb } from "@/lib/db";
import { deleteEntry } from "@/lib/actions";
import { brl } from "@/lib/data";
import type { Entry } from "@/lib/types";
import TipoIcon from "@/components/TipoIcon";

export const dynamic = "force-dynamic";

function descreveRecorrencia(e: Entry): string {
  const r = e.recorrencia;
  const nome =
    r.tipo === "unica" ? "única" :
    r.tipo === "diaria" ? `diária${r.intervalo > 1 ? ` (a cada ${r.intervalo}d)` : ""}` :
    r.tipo === "semanal" ? `semanal${r.intervalo > 1 ? ` (a cada ${r.intervalo}s)` : ""}` :
    r.tipo === "mensal" ? `mensal${r.intervalo > 1 ? ` (a cada ${r.intervalo}m)` : ""}` :
    `anual${r.intervalo > 1 ? ` (a cada ${r.intervalo}a)` : ""}`;
  const inicio = r.inicio.split("-").reverse().join("/");
  const fim =
    r.fim.tipo === "parcelas" ? ` · ${r.fim.parcelas}x` :
    r.fim.tipo === "data" ? ` · até ${r.fim.data.split("-").reverse().join("/")}` :
    "";
  return `${nome} · desde ${inicio}${fim}`;
}

export default async function AdicionarPage() {
  const db = await readDb();
  const entries = [...db.entries].reverse();

  return (
    <div>
      <h1 className="page-title page-title-shifted">adicionar</h1>

      <EntryForm />

      <h2 style={{ fontSize: 13, color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.04em", margin: "32px 0 12px" }}>
        lançamentos ({entries.length})
      </h2>

      <div className="card" style={{ padding: "4px 20px" }}>
        {entries.length === 0 && <p className="muted" style={{ padding: 16 }}>nenhum lançamento.</p>}
        {entries.map((e) => {
          const sinal = e.tipo === "entrada" ? 1 : -1;
          return (
            <div key={e.id} className="entry-row">
              <div className="entry-main">
                <div className="entry-desc" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <TipoIcon tipo={e.tipo} size={15} />
                  {e.descricao}
                </div>
                <div className="entry-meta">
                  {e.tipo}{e.tag ? ` · ${e.tag}` : ""} · {descreveRecorrencia(e)}
                </div>
              </div>
              <div className="entry-val" style={{ color: sinal > 0 ? "var(--green)" : "var(--red)" }}>
                {brl(sinal * e.valor)}
              </div>
              <form action={deleteEntry}>
                <input type="hidden" name="id" value={e.id} />
                <button type="submit" className="btn-danger" title="excluir">×</button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { brl } from "@/lib/data";
import type { Entry } from "@/lib/types";
import TipoIcon from "./TipoIcon";
import { useAddModal } from "./AddModalProvider";
import DeleteButton from "./DeleteButton";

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

export default function EntradasList({ entries }: { entries: Entry[] }) {
  const { openEdit } = useAddModal();

  return (
    <div>
      <h1 className="page-title">entradas</h1>

      <h2 style={{ fontSize: 13, color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.04em", margin: "0 0 12px" }}>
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
              <button type="button" className="btn-link" onClick={() => openEdit(e)}>editar</button>
              <DeleteButton
                alvo={{
                  kind: "serie",
                  id: e.id,
                  data: e.recorrencia.inicio,
                  recorrente: e.recorrencia.tipo !== "unica",
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

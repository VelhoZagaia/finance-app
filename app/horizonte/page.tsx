"use client";

import { useState, useEffect } from "react";
import { brl, saldoClass } from "@/lib/data";

export const dynamic = "force-dynamic";

interface HorizonteData {
  meses: string[];
  dias: number[];
  matriz: number[][];
  diasPorMes: number[];
  anoMes: { ano: number; mes: number }[];
  hoje: string;
  limite: number;
}

const MESES_AHEAD_PADRAO = 8;

export default function HorizontePage() {
  const [mesesAhead, setMesesAhead] = useState(MESES_AHEAD_PADRAO);
  const [dados, setDados] = useState<HorizonteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [rascunho, setRascunho] = useState(MESES_AHEAD_PADRAO);

  useEffect(() => {
    let cancelled = false;

    async function carregar() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/horizonte?meses=${mesesAhead + 1}`);
        if (!res.ok) throw new Error("Erro ao carregar projeção");
        const data: HorizonteData = await res.json();
        if (!cancelled) setDados(data);
      } catch {
        if (!cancelled) setError("Falha ao carregar dados");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    carregar();
    return () => {
      cancelled = true;
    };
  }, [mesesAhead]);

  // fecha o modal com Escape
  useEffect(() => {
    if (!modalAberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalAberto(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modalAberto]);

  const abrirModal = () => {
    setRascunho(mesesAhead);
    setModalAberto(true);
  };

  const aplicar = (e: React.FormEvent) => {
    e.preventDefault();
    const v = Math.max(1, Math.min(960, Number(rascunho) || MESES_AHEAD_PADRAO));
    setMesesAhead(v);
    setModalAberto(false);
  };

  const totalMeses = dados?.meses.length ?? mesesAhead + 1;
  const hojeDia = dados ? Number(dados.hoje.slice(8, 10)) : -1;

  return (
    <div className="horizonte-wrapper">
      <table className="horizonte-grid">
        <thead>
          <tr>
            <th className="hz-top-header" colSpan={totalMeses}>
              <div className="hz-header-pinned">
                <span className="page-title">horizonte de saldos</span>
                <button
                  className="hz-gear"
                  onClick={abrirModal}
                  title="configurar horizonte de meses"
                  aria-label="configurar horizonte"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                </button>
              </div>
            </th>
          </tr>
          <tr>
            {dados?.meses.map((m, mi) => (
              <th key={m} className={"hz-month" + (mi === 0 ? " hz-current" : "")}>
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dados?.dias.map((dia, di) => (
            <tr key={dia}>
              {dados.meses.map((_, mi) => {
                if (dia > dados.diasPorMes[mi]) {
                  return <td key={mi} className="hz-empty" />;
                }
                const { ano, mes } = dados.anoMes[mi];
                const dow = new Date(ano, mes, dia).getDay();
                const isToday = mi === 0 && dia === hojeDia;
                const isWeekend = dow === 0 || dow === 6;
                const v = dados.matriz[di]?.[mi] ?? 0;
                return (
                  <td key={mi}>
                    <div className="hz-cell-split">
                      <div className={"hz-day" + (isToday ? " hz-today" : isWeekend ? " hz-weekend" : "")}>{dia}</div>
                      <div className={"hz-value " + saldoClass(v, dados.limite)}>{brl(v)}</div>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {loading && <p className="horizonte-status">Carregando...</p>}
      {error && <p className="horizonte-status" style={{ color: "var(--red)" }}>{error}</p>}

      {modalAberto && (
        <div className="hz-modal-backdrop" onClick={() => setModalAberto(false)}>
          <div
            className="hz-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="configModalTitle"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hz-modal-header">
              <h2 className="hz-modal-title" id="configModalTitle">configurar horizonte</h2>
              <button className="hz-modal-close" onClick={() => setModalAberto(false)} aria-label="fechar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <form className="hz-modal-body" onSubmit={aplicar}>
              <div className="hz-input-group">
                <label htmlFor="monthsAhead">Meses à frente (além do mês atual)</label>
                <input
                  id="monthsAhead"
                  type="number"
                  className="hz-months-input"
                  min={1}
                  max={960}
                  value={rascunho}
                  onChange={(e) => setRascunho(Number(e.target.value))}
                  required
                  autoFocus
                />
                <span className="hz-helper">Mínimo: 1 mês • Máximo: 960 meses (80 anos)</span>
                <div className="hz-pills">
                  {[12, 60, 240, 960].map((v) => (
                    <button key={v} type="button" className="hz-pill" onClick={() => setRascunho(v)}>
                      +{v}m
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="hz-apply">aplicar horizonte</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

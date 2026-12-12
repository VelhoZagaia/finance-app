"use client";

import { useState } from "react";
import { createEntry } from "@/lib/actions";
import TipoIcon from "./TipoIcon";
import type { TipoLancamento, TipoRecorrencia } from "@/lib/types";

const TIPOS: { value: TipoLancamento; label: string }[] = [
  { value: "entrada", label: "entrada" },
  { value: "saida", label: "saída" },
  { value: "diario", label: "diário" },
  { value: "economia", label: "economia" },
  { value: "cartao", label: "cartão" },
];

const RECORRENCIAS: { value: TipoRecorrencia; label: string }[] = [
  { value: "unica", label: "não repete" },
  { value: "diaria", label: "diária" },
  { value: "semanal", label: "semanal" },
  { value: "mensal", label: "mensal" },
  { value: "anual", label: "anual" },
];

function hojeISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function IconeLinha({ children }: { children: React.ReactNode }) {
  return <div className="modal-row-icon">{children}</div>;
}

const svgProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export default function AddModal({
  prefill,
  onFechar,
}: {
  prefill: { iso?: string; tipo?: TipoLancamento };
  onFechar: () => void;
}) {
  const [tipo, setTipo] = useState<TipoLancamento>(prefill.tipo ?? "saida");
  const [recTipo, setRecTipo] = useState<TipoRecorrencia>("unica");

  return (
    <div className="modal-backdrop" onClick={onFechar}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title" id="modalTitle">adicionar</h2>
          <button className="modal-close" onClick={onFechar} aria-label="fechar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form
          className="modal-body"
          action={async (fd) => {
            await createEntry(fd);
            onFechar();
          }}
        >
          {/* valor */}
          <div className="modal-row">
            <div className="modal-row-left">
              <IconeLinha>
                <svg {...svgProps}>
                  <rect x="2" y="5" width="16" height="11" rx="2" />
                  <circle cx="10" cy="10.5" r="2" fill="currentColor" stroke="none" />
                  <path d="M6 19h14a2 2 0 0 0 2-2V9" />
                </svg>
              </IconeLinha>
              <span className="modal-prefix">R$</span>
              <input
                type="text"
                name="valor"
                className="modal-input"
                placeholder="0,00"
                inputMode="decimal"
                required
                autoFocus
              />
            </div>
          </div>

          {/* tipo */}
          <div className="modal-row">
            <div className="modal-row-left">
              <IconeLinha>
                <TipoIcon tipo={tipo} size={20} />
              </IconeLinha>
              <div className="modal-select-wrap">
                <select
                  name="tipo"
                  className="modal-select"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoLancamento)}
                >
                  {TIPOS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-chev"><Chevron /></div>
          </div>

          {/* descrição */}
          <div className="modal-row">
            <div className="modal-row-left">
              <IconeLinha>
                <svg {...svgProps} width={19} height={19}>
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                </svg>
              </IconeLinha>
              <input
                type="text"
                name="descricao"
                className="modal-input"
                placeholder="descrição"
                required
              />
            </div>
          </div>

          {/* data */}
          <div className="modal-row">
            <div className="modal-row-left">
              <IconeLinha>
                <svg {...svgProps} width={19} height={19}>
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <rect x="7" y="14" width="3" height="3" fill="currentColor" stroke="none" />
                </svg>
              </IconeLinha>
              <span className="modal-label">data</span>
            </div>
            <div className="modal-row-right">
              <input
                type="date"
                name="inicio"
                className="modal-date"
                defaultValue={prefill.iso ?? hojeISO()}
                required
              />
            </div>
          </div>

          {/* repetição */}
          <div className="modal-row">
            <div className="modal-row-left">
              <IconeLinha>
                <svg {...svgProps}>
                  <path d="M21 12V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <path d="M16 19a3 3 0 1 0 3-3" />
                  <polyline points="19 13 19 16 16 16" />
                </svg>
              </IconeLinha>
              <div className="modal-select-wrap">
                <select
                  name="recTipo"
                  className="modal-select"
                  value={recTipo}
                  onChange={(e) => setRecTipo(e.target.value as TipoRecorrencia)}
                >
                  {RECORRENCIAS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-chev"><Chevron /></div>
          </div>

          {/* tags */}
          <div className="modal-row">
            <div className="modal-row-left">
              <IconeLinha>
                <svg {...svgProps} width={19} height={19}>
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </IconeLinha>
              <input
                type="text"
                name="tag"
                className="modal-input"
                placeholder="tags"
              />
            </div>
          </div>

          <button type="submit" className="modal-submit">adicionar</button>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { brl, brlPlain } from "@/lib/data";
import { createCaixinha, updateCaixinha } from "@/lib/actions";
import DeleteButton from "./DeleteButton";
import { useAddModal } from "./AddModalProvider";

export interface CaixinhaCard {
  id: string;
  nome: string;
  meta?: number;
  dataAlvo?: string;
  saldoAtual: number; // líquido até hoje (base para validar resgates)
  saldoNoMes: number; // líquido até o fim do mês selecionado (exibição)
  netNoMes: number;
  aporteRecorrente: number;
}

export interface ResumoCaixinhas {
  totalGuardado: number;
  somaMetas: number;
  guardadoNoMes: number;
}

type Edicao =
  | null
  | { tipo: "form"; inicial: { id?: string; nome: string; meta?: number; dataAlvo?: string } | null };

function metaLabel(c: CaixinhaCard): string {
  const alvo = c.dataAlvo
    ? `alvo: ${c.dataAlvo.slice(5, 7)}/${c.dataAlvo.slice(0, 4)}`
    : "sem data fixa";
  if (!c.meta) return alvo;
  const pct = Math.min(100, Math.round((c.saldoNoMes / c.meta) * 100));
  return `${alvo} · ${pct}%`;
}

export default function CaixinhasView({
  caixinhas,
  resumo,
  mesLabel,
  mesAtual,
  hojeISO,
}: {
  caixinhas: CaixinhaCard[];
  resumo: ResumoCaixinhas;
  mesLabel: string;
  mesAtual: string;
  hojeISO: string;
}) {
  const router = useRouter();
  const { openAdd } = useAddModal();
  const [edicao, setEdicao] = useState<Edicao>(null);

  const [ano, mes1] = mesAtual.split("-").map(Number);
  const navegarMes = (n: number) => {
    const i = ano * 12 + (mes1 - 1) + n;
    const a = Math.floor(i / 12);
    const m = (i % 12) + 1;
    router.push(`/caixinhas?mes=${a}-${String(m).padStart(2, "0")}`);
  };

  return (
    <div className="tags-page">
      <header className="tags-topbar">
        <h1 className="tags-title">caixinhas</h1>
        <div className="tags-month-switcher">
          <button type="button" className="tags-month-btn" onClick={() => navegarMes(-1)} aria-label="Mês anterior">‹</button>
          <span className="tags-month-label">{mesLabel}</span>
          <button type="button" className="tags-month-btn" onClick={() => navegarMes(1)} aria-label="Próximo mês">›</button>
        </div>
        <div className="tags-topbar-spacer" aria-hidden="true" />
      </header>

      <div className="cx-container">
        <p className="cx-subtitle">
          aportes/resgates refletem na coluna <strong>economias</strong> do fluxo diário
        </p>

        <section className="cx-summary-grid">
          <div className="cx-summary-card highlight">
            <div className="cx-summary-label">total guardado até {mesLabel}</div>
            <div className="cx-summary-value">{brl(resumo.totalGuardado)}</div>
          </div>
          <div className="cx-summary-card">
            <div className="cx-summary-label">soma das metas</div>
            <div className="cx-summary-value">{brl(resumo.somaMetas)}</div>
          </div>
          <div className="cx-summary-card">
            <div className="cx-summary-label">guardado em {mesLabel.split("/")[0]}</div>
            <div className="cx-summary-value">{brl(resumo.guardadoNoMes)}</div>
          </div>
        </section>

        <div className="cx-actions">
          <button
            type="button"
            className="btn-primary cx-new-btn"
            onClick={() => setEdicao({ tipo: "form", inicial: null })}
          >
            + nova caixinha
          </button>
        </div>

        <section className="cx-grid">
          {caixinhas.length === 0 && (
            <p className="muted">nenhuma caixinha ainda. use “nova caixinha” para começar.</p>
          )}

          {caixinhas.map((c) => {
            const pct = c.meta ? Math.min(100, (c.saldoNoMes / c.meta) * 100) : null;
            const faltam = c.meta ? Math.max(0, c.meta - c.saldoNoMes) : 0;
            return (
              <article className="cx-card" key={c.id}>
                <div className="cx-card-top">
                  <div className="cx-card-identity">
                    <span className="cx-icon">
                      <img src="/icons/economia.webp" alt="" />
                    </span>
                    <div>
                      <h2 className="cx-name">{c.nome}</h2>
                      <div className="cx-meta">{metaLabel(c)}</div>
                    </div>
                  </div>
                  {c.aporteRecorrente > 0 && (
                    <span className="cx-pill">mensal: {brl(c.aporteRecorrente)}</span>
                  )}
                </div>

                <div className="cx-values">
                  <span className="cx-current">{brl(c.saldoNoMes)}</span>
                  {c.meta ? <span className="cx-target">de {brl(c.meta)}</span> : null}
                </div>

                {pct !== null && (
                  <div className="cx-progress-track">
                    <div className="cx-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                )}

                <div className="cx-footer">
                  <span className="cx-pace">
                    {c.meta ? <>faltam <strong>{brl(faltam)}</strong></> : <span className="soft">sem meta definida</span>}
                  </span>
                  <div className="cx-card-actions">
                    <button
                      type="button"
                      className="cx-btn-sm cx-btn-aporte"
                      onClick={() =>
                        openAdd({
                          tipo: "economia",
                          caixinhaId: c.id,
                          sentido: "aporte",
                          saldoDisponivel: c.saldoAtual,
                        })
                      }
                    >
                      + guardar
                    </button>
                    <button
                      type="button"
                      className="cx-btn-sm"
                      onClick={() =>
                        openAdd({
                          tipo: "economia",
                          caixinhaId: c.id,
                          sentido: "resgate",
                          saldoDisponivel: c.saldoAtual,
                        })
                      }
                    >
                      ⇄ resgatar
                    </button>
                    <button
                      type="button"
                      className="cx-btn-sm"
                      onClick={() =>
                        setEdicao({
                          tipo: "form",
                          inicial: { id: c.id, nome: c.nome, meta: c.meta, dataAlvo: c.dataAlvo },
                        })
                      }
                    >
                      editar
                    </button>
                    <DeleteButton alvo={{ kind: "caixinha", id: c.id, nome: c.nome, saldo: c.saldoAtual }} />
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {edicao?.tipo === "form" && (
        <CaixinhaFormModal
          key={edicao.inicial?.id ?? "nova"}
          inicial={edicao.inicial}
          onFechar={() => setEdicao(null)}
        />
      )}
    </div>
  );
}

function FecharBtn({ onFechar }: { onFechar: () => void }) {
  return (
    <button className="modal-close" onClick={onFechar} aria-label="fechar">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  );
}

function CaixinhaFormModal({
  inicial,
  onFechar,
}: {
  inicial: { id?: string; nome: string; meta?: number; dataAlvo?: string } | null;
  onFechar: () => void;
}) {
  const editando = !!(inicial && inicial.id);
  return (
    <div className="modal-backdrop" onClick={onFechar}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{editando ? "editar caixinha" : "nova caixinha"}</h2>
          <FecharBtn onFechar={onFechar} />
        </div>
        <form
          className="modal-body"
          action={async (fd) => {
            if (editando) await updateCaixinha(fd);
            else await createCaixinha(fd);
            onFechar();
          }}
        >
          {editando && <input type="hidden" name="id" value={inicial!.id} />}

          <div className="modal-row">
            <div className="modal-row-left">
              <input
                type="text"
                name="nome"
                className="modal-input"
                placeholder="nome da caixinha"
                defaultValue={inicial?.nome ?? ""}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="modal-row">
            <div className="modal-row-left">
              <span className="modal-prefix">R$</span>
              <input
                type="text"
                name="meta"
                className="modal-input"
                placeholder="meta (opcional)"
                inputMode="decimal"
                defaultValue={inicial?.meta != null ? brlPlain(inicial.meta) : ""}
              />
            </div>
          </div>

          <div className="modal-row">
            <div className="modal-row-left">
              <span className="modal-label">data-alvo</span>
            </div>
            <div className="modal-row-right">
              <input
                type="date"
                name="dataAlvo"
                className="modal-date"
                defaultValue={inicial?.dataAlvo ?? ""}
              />
            </div>
          </div>

          <button type="submit" className="modal-submit">{editando ? "salvar" : "criar"}</button>
        </form>
      </div>
    </div>
  );
}


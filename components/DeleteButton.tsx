"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { brl } from "@/lib/data";
import {
  clearEntries,
  deleteCaixinha,
  deleteGastoVariavel,
  deleteOccurrence,
  deleteOccurrenceAndFuture,
  deleteTag,
} from "@/lib/actions";

// Alvo da exclusão: define o título, o aviso e qual server action dispara.
export type DeleteAlvo =
  | { kind: "serie"; id: string; data: string; recorrente: boolean }
  | { kind: "gasto"; id: string }
  | { kind: "tag"; nome: string }
  | { kind: "caixinha"; id: string; nome: string; saldo: number }
  | { kind: "banco" };

const TITULO: Record<DeleteAlvo["kind"], string> = {
  serie: "excluir lançamento",
  gasto: "excluir gasto variável",
  tag: "excluir tag",
  caixinha: "excluir caixinha",
  banco: "limpar banco de dados",
};

const CONFIRMAR: Record<DeleteAlvo["kind"], string> = {
  serie: "excluir",
  gasto: "excluir",
  tag: "excluir tag",
  caixinha: "excluir caixinha",
  banco: "apagar tudo",
};

function Lixeira() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

export default function DeleteButton({
  alvo,
  label,
  titulo,
}: {
  alvo: DeleteAlvo;
  label?: string;
  titulo?: string;
}) {
  const [aberto, setAberto] = useState(false);
  const [escopo, setEscopo] = useState<"este" | "proximos">("este");
  const [ciente, setCiente] = useState(false);

  // reabre sempre limpo
  const abrir = () => {
    setEscopo("este");
    setCiente(false);
    setAberto(true);
  };

  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto]);

  const aviso =
    alvo.kind === "serie"
      ? alvo.recorrente
        ? "escolha o alcance da exclusão."
        : "este lançamento será removido."
      : alvo.kind === "gasto"
        ? "o gasto sai do orçamento e a previsão diária é recalculada."
        : alvo.kind === "tag"
          ? "os lançamentos continuam, apenas perdem esta tag."
          : alvo.kind === "caixinha"
            ? alvo.saldo > 0
              ? `será lançado "resgate total" de ${brl(alvo.saldo)} hoje e a caixinha será removida.`
              : "a caixinha será removida."
            : "todos os lançamentos serão apagados. configurações, gastos variáveis e perfil são mantidos.";

  const enviar = async (fd: FormData) => {
    if (alvo.kind === "serie") {
      if (String(fd.get("escopo") ?? "este") === "proximos") await deleteOccurrenceAndFuture(fd);
      else await deleteOccurrence(fd);
    } else if (alvo.kind === "gasto") {
      await deleteGastoVariavel(fd);
    } else if (alvo.kind === "tag") {
      await deleteTag(fd);
    } else if (alvo.kind === "caixinha") {
      await deleteCaixinha(fd);
    } else {
      await clearEntries();
    }
    setAberto(false);
  };

  return (
    <>
      {label ? (
        <button type="button" className="btn-danger-outline" onClick={abrir}>
          {label}
        </button>
      ) : (
        <button type="button" className="btn-trash" onClick={abrir} aria-label="excluir" title="excluir">
          <Lixeira />
        </button>
      )}

      {aberto &&
        createPortal(
          <div className="modal-backdrop" onClick={() => setAberto(false)}>
            <div
              className="modal delete-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="deleteTitle"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h2 className="modal-title" id="deleteTitle">{titulo ?? TITULO[alvo.kind]}</h2>
                <button className="modal-close" onClick={() => setAberto(false)} aria-label="fechar">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <form className="modal-body" action={enviar}>
                <p className="soft">{aviso}</p>

                {alvo.kind === "serie" && (
                  <>
                    <input type="hidden" name="id" value={alvo.id} />
                    <input type="hidden" name="data" value={alvo.data} />
                  </>
                )}
                {alvo.kind === "gasto" && <input type="hidden" name="id" value={alvo.id} />}
                {alvo.kind === "tag" && <input type="hidden" name="nome" value={alvo.nome} />}
                {alvo.kind === "caixinha" && <input type="hidden" name="id" value={alvo.id} />}

                {alvo.kind === "serie" && alvo.recorrente && (
                  <div className="delete-options">
                    <label className="delete-option">
                      <input
                        type="radio"
                        name="escopo"
                        value="este"
                        checked={escopo === "este"}
                        onChange={() => setEscopo("este")}
                      />
                      excluir só este
                    </label>
                    <label className="delete-option">
                      <input
                        type="radio"
                        name="escopo"
                        value="proximos"
                        checked={escopo === "proximos"}
                        onChange={() => setEscopo("proximos")}
                      />
                      este e os próximos
                    </label>
                  </div>
                )}

                <label className="delete-check">
                  <input type="checkbox" checked={ciente} onChange={(e) => setCiente(e.target.checked)} />
                  <span>entendo que esta ação não pode ser desfeita.</span>
                </label>

                <button type="submit" className="delete-confirm" disabled={!ciente}>
                  {CONFIRMAR[alvo.kind]}
                </button>
                <button
                  type="button"
                  className="btn-link"
                  style={{ marginTop: 10, width: "100%" }}
                  onClick={() => setAberto(false)}
                >
                  cancelar
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

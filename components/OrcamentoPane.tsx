"use client";

import { useState } from "react";
import { brl, brlPlain } from "@/lib/data";
import { createGastoVariavel, updateGastoVariavel, deleteGastoVariavel, updateSettings } from "@/lib/actions";
import type { GastoVariavel } from "@/lib/types";

const DIAS_RECOMENDADO = 30;

export default function OrcamentoPane({
  gastos,
  diasPrevisao,
}: {
  gastos: GastoVariavel[];
  diasPrevisao: number;
}) {
  const [dias, setDias] = useState(String(diasPrevisao));
  const total = gastos.reduce((a, g) => a + g.valor, 0);
  const divisor = Number(dias) > 0 ? Number(dias) : DIAS_RECOMENDADO;
  const previsao = total / divisor;

  return (
    <div className="settings-wrap">
      <section className="settings-card">
        <h2>previsão diária</h2>
        <p className="soft">
          some os gastos variáveis do mês e divida por {divisor}. esse valor vira a referência
          em cinza dos dias futuros na tabela de saldos.
        </p>

        <div className="settings-preview" style={{ gap: 24, alignItems: "flex-end" }}>
          <div>
            <div className="label" style={{ fontSize: 12, color: "var(--text-soft)" }}>total mensal</div>
            <div style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{brl(total)}</div>
          </div>
          <div className="mult" style={{ color: "var(--text-muted)", fontSize: 18 }}>÷ {divisor}</div>
          <div>
            <div className="label" style={{ fontSize: 12, color: "var(--text-soft)" }}>previsão diária</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "var(--green)", fontVariantNumeric: "tabular-nums" }}>{brl(previsao)}</div>
          </div>
        </div>

        <form action={updateSettings} className="settings-control">
          <label className="form-field" style={{ maxWidth: 220 }}>
            <span>dividir por (dias)</span>
            <input
              name="diasPrevisao"
              type="number"
              min={1}
              max={366}
              step={1}
              value={dias}
              onChange={(e) => setDias(e.target.value)}
              required
            />
            <span className="form-hint">recomendado: {DIAS_RECOMENDADO} dias</span>
          </label>
          <button type="submit" className="btn-primary">salvar</button>
        </form>
      </section>

      <section className="settings-card">
        <h2>gastos variáveis do mês</h2>
        <p className="soft">tudo que não é boleto/despesa fixa: lazer, mercado, transporte, beleza…</p>

        <form action={createGastoVariavel} className="form-row" style={{ marginBottom: 16 }}>
          <label className="form-field">
            <span>descrição</span>
            <input name="descricao" placeholder="ex.: mercado" required />
          </label>
          <label className="form-field">
            <span>valor mensal (R$)</span>
            <input name="valor" inputMode="decimal" placeholder="0,00" required />
          </label>
          <label className="form-field">
            <span>tag (opcional)</span>
            <input name="tag" />
          </label>
          <button type="submit" className="btn-primary" style={{ alignSelf: "flex-end" }}>adicionar</button>
        </form>

        <div className="card" style={{ padding: "4px 20px" }}>
          {gastos.length === 0 && (
            <p className="muted" style={{ padding: 16 }}>nenhum gasto variável cadastrado.</p>
          )}
          {gastos.map((g) => (
            <GastoRow key={g.id} gasto={g} />
          ))}
        </div>
      </section>
    </div>
  );
}

function GastoRow({ gasto }: { gasto: GastoVariavel }) {
  const [editando, setEditando] = useState(false);

  if (editando) {
    return (
      <form
        action={async (fd) => {
          await updateGastoVariavel(fd);
          setEditando(false);
        }}
        className="entry-row"
        style={{ gap: 12, flexWrap: "wrap" }}
      >
        <input type="hidden" name="id" value={gasto.id} />
        <label className="form-field" style={{ flex: 2 }}>
          <span>descrição</span>
          <input name="descricao" defaultValue={gasto.descricao} required />
        </label>
        <label className="form-field">
          <span>valor (R$)</span>
          <input name="valor" inputMode="decimal" defaultValue={brlPlain(gasto.valor)} required />
        </label>
        <label className="form-field">
          <span>tag</span>
          <input name="tag" defaultValue={gasto.tag ?? ""} />
        </label>
        <div style={{ display: "flex", gap: 8, alignSelf: "flex-end" }}>
          <button type="submit" className="btn-primary">salvar</button>
          <button type="button" className="btn-link" onClick={() => setEditando(false)}>cancelar</button>
        </div>
      </form>
    );
  }

  return (
    <div className="entry-row">
      <div className="entry-main">
        <div className="entry-desc">{gasto.descricao}</div>
        <div className="entry-meta">{gasto.tag ? gasto.tag : "sem tag"} · mensal</div>
      </div>
      <div className="entry-val" style={{ color: "var(--red)" }}>{brl(gasto.valor)}</div>
      <button type="button" className="btn-link" onClick={() => setEditando(true)}>editar</button>
      <form action={deleteGastoVariavel}>
        <input type="hidden" name="id" value={gasto.id} />
        <button type="submit" className="btn-danger" title="excluir">×</button>
      </form>
    </div>
  );
}

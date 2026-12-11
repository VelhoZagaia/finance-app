"use client";

import { useState } from "react";
import { createEntry } from "@/lib/actions";
import TipoIcon from "./TipoIcon";
import type { TipoLancamento } from "@/lib/types";

const TIPOS = [
  { value: "entrada", label: "entrada", hint: "salário, comissão, vales" },
  { value: "saida", label: "saída", hint: "gastos fixos, boletos, aluguel" },
  { value: "diario", label: "diário", hint: "gastos variáveis, compras" },
  { value: "economia", label: "economia", hint: "reserva, investimento" },
  { value: "cartao", label: "cartão", hint: "gastos ou total da fatura" },
];

const RECORRENCIAS = [
  { value: "unica", label: "única" },
  { value: "diaria", label: "diária" },
  { value: "semanal", label: "semanal" },
  { value: "mensal", label: "mensal" },
  { value: "anual", label: "anual" },
];

export default function EntryForm() {
  const [tipo, setTipo] = useState("saida");
  const [recTipo, setRecTipo] = useState("mensal");
  const [fimTipo, setFimTipo] = useState("infinita");
  const [iso, setIso] = useState(() => {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${dia}`;
  });

  return (
    <form action={createEntry} className="entry-form">
      <div className="form-row">
        <label className="form-field">
          <span>descrição</span>
          <input name="descricao" placeholder="ex.: conta de água" required />
        </label>
        <label className="form-field">
          <span>valor (R$)</span>
          <input name="valor" inputMode="decimal" placeholder="0,00" required />
        </label>
      </div>

      <div className="form-row">
        <label className="form-field">
          <span>tipo</span>
          <select name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
            {TIPOS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <span className="form-hint" style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <TipoIcon tipo={tipo as TipoLancamento} size={14} />
            {TIPOS.find((t) => t.value === tipo)?.hint}
          </span>
        </label>
        <label className="form-field">
          <span>tag (opcional)</span>
          <input name="tag" placeholder="ex.: boletos" />
        </label>
      </div>

      <fieldset className="form-fieldset">
        <legend>recorrência</legend>
        <div className="form-row">
          <label className="form-field">
            <span>tipo</span>
            <select name="recTipo" value={recTipo} onChange={(e) => setRecTipo(e.target.value)}>
              {RECORRENCIAS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>a cada</span>
            <input name="intervalo" type="number" min={1} defaultValue={1} />
            <small className="form-hint">
              {recTipo === "diaria" && "dias"}
              {recTipo === "semanal" && "semanas"}
              {recTipo === "mensal" && "meses"}
              {recTipo === "anual" && "anos"}
              {recTipo === "unica" && "—"}
            </small>
          </label>
        </div>

        <div className="form-row">
          <label className="form-field">
            <span>{recTipo === "unica" ? "data" : "1ª ocorrência"}</span>
            <input name="inicio" type="date" value={iso} onChange={(e) => setIso(e.target.value)} required />
          </label>
          {recTipo === "mensal" && (
            <label className="form-field">
              <span>dia do mês (opcional)</span>
              <input name="diaDoMes" type="number" min={1} max={31} placeholder="ex.: 5" />
              <small className="form-hint">vazio = dia da 1ª ocorrência</small>
            </label>
          )}
        </div>

        {recTipo !== "unica" && (
          <div className="form-row">
            <label className="form-field">
              <span>termina</span>
              <select name="fimTipo" value={fimTipo} onChange={(e) => setFimTipo(e.target.value)}>
                <option value="infinita">infinito</option>
                <option value="parcelas">após N parcelas</option>
                <option value="data">em uma data</option>
              </select>
            </label>
            {fimTipo === "parcelas" && (
              <label className="form-field">
                <span>parcelas</span>
                <input name="parcelas" type="number" min={1} defaultValue={12} />
              </label>
            )}
            {fimTipo === "data" && (
              <label className="form-field">
                <span>data final</span>
                <input name="fimData" type="date" />
              </label>
            )}
          </div>
        )}
      </fieldset>

      <button type="submit" className="btn-primary">adicionar lançamento</button>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { brl, brlPlain, saldoClass } from "@/lib/data";
import type { Recorrencia, TipoLancamento, TipoRecorrencia } from "@/lib/types";
import { createEntry, updateEntry, deleteOccurrence, deleteOccurrenceAndFuture } from "@/lib/actions";
import TipoIcon from "./TipoIcon";

export interface CardData {
  id: string;
  data: string; // ISO
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  tag?: string;
  recorrencia: Recorrencia;
}

export interface SaldoRow {
  dia: number;
  iso: string;
  entradas: number;
  saidas: number;
  diarios: number;
  economias: number;
  cartao: number;
  saldo: number;
}

export interface GrupoData {
  key: string;
  mesLabel: string;
  rows: SaldoRow[];
  total: { entradas: number; saidas: number; diarios: number; economias: number; cartao: number; saldo: number };
}

// coluna da tabela -> tipo de lançamento
const COLUNAS: { campo: keyof Omit<SaldoRow, "dia" | "iso" | "saldo">; tipo: TipoLancamento; rotulo: string }[] = [
  { campo: "entradas", tipo: "entrada", rotulo: "entradas" },
  { campo: "saidas", tipo: "saida", rotulo: "saídas" },
  { campo: "diarios", tipo: "diario", rotulo: "diários" },
  { campo: "economias", tipo: "economia", rotulo: "economias" },
  { campo: "cartao", tipo: "cartao", rotulo: "cartão" },
];

const chaveDetalhe = (iso: string, tipo: TipoLancamento) => `${iso}|${tipo}`;

export default function SaldosTable({
  grupos,
  detalhes,
  limite,
  previsaoDiaria,
  hojeISO,
}: {
  grupos: GrupoData[];
  detalhes: Record<string, CardData[]>;
  limite: number;
  previsaoDiaria: number;
  hojeISO: string;
}) {
  const [celula, setCelula] = useState<{ iso: string; tipo: TipoLancamento } | null>(null);

  const cards = celula ? detalhes[chaveDetalhe(celula.iso, celula.tipo)] ?? [] : [];
  const totalCelula = cards.reduce((a, c) => a + c.valor, 0);
  const tipoRotulo = celula ? COLUNAS.find((c) => c.tipo === celula.tipo)?.rotulo ?? celula.tipo : "";

  return (
    <>
      <div className="card" style={{ padding: "12px 20px" }}>
        <table className="saldos">
          <thead className="saldos-sticky">
            <tr>
              <th>dia</th>
              {COLUNAS.map((c) => (
                <th key={c.campo} className="th-icon">
                  <TipoIcon tipo={c.tipo} size={14} />
                  <span>{c.rotulo}</span>
                </th>
              ))}
              <th>saldos</th>
            </tr>
          </thead>
          <tbody>
            {grupos.map((g) => (
              <Grupo
                key={g.key}
                grupo={g}
                detalhes={detalhes}
                limite={limite}
                previsaoDiaria={previsaoDiaria}
                hojeISO={hojeISO}
                onAbrir={(iso, tipo) => setCelula({ iso, tipo })}
              />
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        aberto={celula !== null}
        iso={celula?.iso ?? ""}
        tipo={celula?.tipo ?? "entrada"}
        tipoRotulo={tipoRotulo}
        total={totalCelula}
        cards={cards}
        onFechar={() => setCelula(null)}
      />
    </>
  );
}

function Grupo({
  grupo,
  detalhes,
  limite,
  previsaoDiaria,
  hojeISO,
  onAbrir,
}: {
  grupo: GrupoData;
  detalhes: Record<string, CardData[]>;
  limite: number;
  previsaoDiaria: number;
  hojeISO: string;
  onAbrir: (iso: string, tipo: TipoLancamento) => void;
}) {
  // mesmo critério da célula em cinza: dia futuro sem diário real conta a previsão
  const previsaoNoDia = (r: SaldoRow) => !r.diarios && r.iso > hojeISO && previsaoDiaria > 0;
  const diasPrevistos = grupo.rows.filter(previsaoNoDia).length;
  const totalDiarios = grupo.total.diarios + diasPrevistos * previsaoDiaria;

  return (
    <>
      <tr className="month-head"><td colSpan={7}>{grupo.mesLabel}</td></tr>
      {grupo.rows.map((r) => (
        <tr key={r.iso}>
          <td>{r.dia}</td>
          {COLUNAS.map((c) => {
            const valor = r[c.campo];
            const classe = c.campo === "entradas" ? "pos" : c.campo === "saidas" ? "neg" : "num";
            // Dia futuro sem gasto real: mostra a previsão em cinza (guia de
            // orçamento). Hoje/passado ficam zerados ("—") até serem lançados.
            const ehPrevisao = c.tipo === "diario" && previsaoNoDia(r);
            return (
              <td
                key={c.campo}
                className={`${valor || ehPrevisao ? classe : "num"} cell-click`}
                onClick={() => onAbrir(r.iso, c.tipo)}
                title="ver lançamentos"
                style={ehPrevisao ? { color: "var(--text-muted)" } : undefined}
              >
                {valor ? brl(valor) : ehPrevisao ? brl(previsaoDiaria) : "—"}
              </td>
            );
          })}
          <td className={`saldo-col ${saldoClass(r.saldo, limite)}`}>{brl(r.saldo)}</td>
        </tr>
      ))}
      <tr className="total-row">
        <td>total</td>
        <td className="pos">{brl(grupo.total.entradas)}</td>
        <td className="neg">{brl(grupo.total.saidas)}</td>
        <td>{brl(totalDiarios)}</td>
        <td>{brl(grupo.total.economias)}</td>
        <td>{brl(grupo.total.cartao)}</td>
        <td className={`saldo-col ${saldoClass(grupo.total.saldo, limite)}`}>{brl(grupo.total.saldo)}</td>
      </tr>
    </>
  );
}

function Drawer({
  aberto,
  iso,
  tipo,
  tipoRotulo,
  total,
  cards,
  onFechar,
}: {
  aberto: boolean;
  iso: string;
  tipo: TipoLancamento;
  tipoRotulo: string;
  total: number;
  cards: CardData[];
  onFechar: () => void;
}) {
  const [criando, setCriando] = useState(false);

  // fecha o editor de criação quando o drawer fecha
  useEffect(() => {
    if (!aberto) setCriando(false);
  }, [aberto]);

  return (
    <>
      <div className={`drawer-backdrop ${aberto ? "show" : ""}`} onClick={onFechar} />
      <aside className={`drawer ${aberto ? "open" : ""}`} aria-hidden={!aberto}>
        <div className="drawer-head">
          <div>
            <div className="drawer-title">{iso.split("-").reverse().join("/")}</div>
            <div className="drawer-sub">{tipoRotulo} · {brl(total)}</div>
          </div>
          <div className="drawer-head-actions">
            <button
              className="btn-add"
              onClick={() => setCriando((v) => !v)}
              aria-label="adicionar lançamento"
              title="adicionar lançamento"
            >
              +
            </button>
            <button className="btn-ghost" onClick={onFechar} aria-label="fechar">×</button>
          </div>
        </div>

        <div className="drawer-list">
          {criando && (
            <CreateCard iso={iso} tipoInicial={tipo} onFechar={() => setCriando(false)} />
          )}
          {cards.length === 0 && !criando && (
            <p className="muted">sem movimentações por aqui. toque no + para adicionar.</p>
          )}
          {cards.map((c) => (
            <LaunchCard key={`${c.id}_${c.data}`} card={c} />
          ))}
        </div>
      </aside>
    </>
  );
}

const TIPOS: { value: TipoLancamento; label: string }[] = [
  { value: "entrada", label: "entrada" },
  { value: "saida", label: "saída" },
  { value: "diario", label: "diário" },
  { value: "economia", label: "economia" },
  { value: "cartao", label: "cartão" },
];

const RECORRENCIAS: { value: TipoRecorrencia; label: string }[] = [
  { value: "unica", label: "única" },
  { value: "diaria", label: "diária" },
  { value: "semanal", label: "semanal" },
  { value: "mensal", label: "mensal" },
  { value: "anual", label: "anual" },
];

function resumeRecorrencia(r: Recorrencia): string {
  const nome =
    r.tipo === "unica" ? "única" :
    r.tipo === "diaria" ? "diária" :
    r.tipo === "semanal" ? "semanal" :
    r.tipo === "mensal" ? "mensal" : "anual";
  const interv = r.intervalo > 1 ? ` a cada ${r.intervalo}` : "";
  const fim =
    r.fim.tipo === "parcelas" ? ` · ${r.fim.parcelas}x` :
    r.fim.tipo === "data" ? ` · até ${r.fim.data.split("-").reverse().join("/")}` : "";
  return `${nome}${interv}${fim} · desde ${r.inicio.split("-").reverse().join("/")}`;
}

function LaunchCard({ card }: { card: CardData }) {
  const [editando, setEditando] = useState(false);
  const sinal = card.tipo === "entrada" ? 1 : -1;
  const recorrente = card.recorrencia.tipo !== "unica";

  return (
    <div className="launch-card">
      {!editando ? (
        <>
          <div className="launch-card-head">
            <div className="launch-main">
              <div className="launch-desc">
                <TipoIcon tipo={card.tipo} size={15} />
                <span>{card.descricao}</span>
              </div>
              <div className="launch-meta">
                {card.tipo}{card.tag ? ` · ${card.tag}` : ""} · {resumeRecorrencia(card.recorrencia)}
              </div>
            </div>
            <div className="launch-val" style={{ color: sinal > 0 ? "var(--green)" : "var(--red)" }}>
              {brl(sinal * card.valor)}
            </div>
          </div>

          <div className="launch-actions">
            <button type="button" className="btn-link" onClick={() => setEditando(true)}>editar</button>
            <form action={deleteOccurrence}>
              <input type="hidden" name="id" value={card.id} />
              <input type="hidden" name="data" value={card.data} />
              <button type="submit" className="btn-link danger">excluir só este</button>
            </form>
            {recorrente && (
              <form action={deleteOccurrenceAndFuture}>
                <input type="hidden" name="id" value={card.id} />
                <input type="hidden" name="data" value={card.data} />
                <button type="submit" className="btn-link danger">este e os próximos</button>
              </form>
            )}
          </div>
        </>
      ) : (
        <CardEditor card={card} onCancelar={() => setEditando(false)} />
      )}
    </div>
  );
}

function CreateCard({
  iso,
  tipoInicial,
  onFechar,
}: {
  iso: string;
  tipoInicial: TipoLancamento;
  onFechar: () => void;
}) {
  const [recTipo, setRecTipo] = useState<TipoRecorrencia>("unica");
  const [fimTipo, setFimTipo] = useState("infinita");

  return (
    <form
      action={async (fd) => {
        await createEntry(fd);
        onFechar();
      }}
      className="card-editor"
    >
      <div className="launch-card-head">
        <div className="launch-desc">novo lançamento</div>
        <button type="button" className="btn-ghost" onClick={onFechar} aria-label="cancelar">×</button>
      </div>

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
          <select name="tipo" defaultValue={tipoInicial}>
            {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label className="form-field">
          <span>tag</span>
          <input name="tag" />
        </label>
      </div>

      <fieldset className="form-fieldset">
        <legend>recorrência</legend>
        <div className="form-row">
          <label className="form-field">
            <span>tipo</span>
            <select name="recTipo" value={recTipo} onChange={(e) => setRecTipo(e.target.value as TipoRecorrencia)}>
              {RECORRENCIAS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
            </select>
          </label>
          <label className="form-field">
            <span>a cada</span>
            <input name="intervalo" type="number" min={1} defaultValue={1} />
          </label>
        </div>
        <div className="form-row">
          <label className="form-field">
            <span>{recTipo === "unica" ? "data" : "1ª ocorrência"}</span>
            <input name="inicio" type="date" defaultValue={iso} required />
          </label>
          {recTipo === "mensal" && (
            <label className="form-field">
              <span>dia do mês</span>
              <input name="diaDoMes" type="number" min={1} max={31} defaultValue={Number(iso.slice(8, 10))} />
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

      <div className="card-editor-actions">
        <button type="submit" className="btn-primary">adicionar</button>
        <button type="button" className="btn-link" onClick={onFechar}>cancelar</button>
      </div>
    </form>
  );
}

function CardEditor({ card, onCancelar }: { card: CardData; onCancelar: () => void }) {
  const r = card.recorrencia;
  const [recTipo, setRecTipo] = useState<TipoRecorrencia>(r.tipo);
  const [fimTipo, setFimTipo] = useState(r.fim.tipo);

  return (
    <form action={updateEntry} className="card-editor">
      <input type="hidden" name="id" value={card.id} />
      <div className="form-row">
        <label className="form-field">
          <span>descrição</span>
          <input name="descricao" defaultValue={card.descricao} required />
        </label>
        <label className="form-field">
          <span>valor (R$)</span>
          <input name="valor" inputMode="decimal" defaultValue={brlPlain(card.valor)} required />
        </label>
      </div>
      <div className="form-row">
        <label className="form-field">
          <span>tipo</span>
          <select name="tipo" defaultValue={card.tipo}>
            {TIPOS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </label>
        <label className="form-field">
          <span>tag</span>
          <input name="tag" defaultValue={card.tag ?? ""} />
        </label>
      </div>

      <fieldset className="form-fieldset">
        <legend>recorrência</legend>
        <div className="form-row">
          <label className="form-field">
            <span>tipo</span>
            <select name="recTipo" value={recTipo} onChange={(e) => setRecTipo(e.target.value as TipoRecorrencia)}>
              {RECORRENCIAS.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
            </select>
          </label>
          <label className="form-field">
            <span>a cada</span>
            <input name="intervalo" type="number" min={1} defaultValue={r.intervalo} />
          </label>
        </div>
        <div className="form-row">
          <label className="form-field">
            <span>{recTipo === "unica" ? "data" : "1ª ocorrência"}</span>
            <input name="inicio" type="date" defaultValue={r.inicio} required />
          </label>
          {recTipo === "mensal" && (
            <label className="form-field">
              <span>dia do mês</span>
              <input name="diaDoMes" type="number" min={1} max={31} defaultValue={r.diaDoMes ?? ""} />
            </label>
          )}
        </div>

        {recTipo !== "unica" && (
          <div className="form-row">
            <label className="form-field">
              <span>termina</span>
              <select name="fimTipo" value={fimTipo} onChange={(e) => setFimTipo(e.target.value as typeof fimTipo)}>
                <option value="infinita">infinito</option>
                <option value="parcelas">após N parcelas</option>
                <option value="data">em uma data</option>
              </select>
            </label>
            {fimTipo === "parcelas" && (
              <label className="form-field">
                <span>parcelas</span>
                <input name="parcelas" type="number" min={1} defaultValue={r.fim.tipo === "parcelas" ? r.fim.parcelas : 12} />
              </label>
            )}
            {fimTipo === "data" && (
              <label className="form-field">
                <span>data final</span>
                <input name="fimData" type="date" defaultValue={r.fim.tipo === "data" ? r.fim.data : ""} />
              </label>
            )}
          </div>
        )}
      </fieldset>

      <div className="card-editor-actions">
        <button type="submit" className="btn-primary">salvar</button>
        <button type="button" className="btn-link" onClick={onCancelar}>cancelar</button>
      </div>
    </form>
  );
}

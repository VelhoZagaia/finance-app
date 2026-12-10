import { TOTAIS_MES, brl, MESES } from "@/lib/data";

export default function TotaisPage() {
  const t = TOTAIS_MES;
  const previsto = t.diasRestantes * t.valorDiario;
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <h1 className="page-title" style={{ margin: 0 }}>totais</h1>
        <button className="range-pill">{MESES[t.mes]}/{t.ano} <span style={{ color: "var(--text-muted)" }}>▾</span></button>
      </div>

      <h2 style={{ fontSize: 13, color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 12 }}>
        cálculos do mês
      </h2>

      <div className="kpi-grid">
        <div className="kpi">
          <div className="label">performance</div>
          <div className="value" style={{ color: "var(--green)" }}>{brl(t.performance)}</div>
          <div className="hint">sobras do mês</div>
        </div>
        <div className="kpi">
          <div className="label">economizado</div>
          <div className="value">{t.economizado.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}%</div>
          <div className="hint" style={{ color: "var(--yellow)" }}>abaixo do ideal</div>
        </div>
        <div className="kpi">
          <div className="label">custo de vida</div>
          <div className="value">{brl(t.custoDeVida)}</div>
          <div className="hint" style={{ color: "var(--green)" }}>dentro da renda</div>
        </div>
        <div className="kpi">
          <div className="label">média diária</div>
          <div className="value">{brl(t.mediaDiaria)}</div>
          <div className="hint">referência {brl(t.refDiaria)}</div>
        </div>
      </div>

      <h2 style={{ fontSize: 13, color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 12 }}>
        fluxo do mês
      </h2>

      <div className="flow-grid">
        <div className="flow-item">
          <div className="label">receitas</div>
          <div className="value" style={{ color: "var(--green)" }}>{brl(t.receitas)}</div>
        </div>
        <div className="flow-item">
          <div className="label">despesas</div>
          <div className="value" style={{ color: "var(--red)" }}>{brl(t.despesas)}</div>
        </div>
        <div className="flow-item">
          <div className="label">diários</div>
          <div className="value">{brl(t.diarios)}</div>
        </div>
        <div className="flow-item">
          <div className="label">economias</div>
          <div className="value">{brl(t.economias)}</div>
        </div>
        <div className="flow-item">
          <div className="label">cartão</div>
          <div className="value">{brl(t.cartao)}</div>
        </div>
      </div>

      <div className="predict-box">
        <div>
          <div className="label">previsão de orçamento diário mensal</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 6 }}>
            <div>
              <div className="label" style={{ fontSize: 11 }}>dias restantes</div>
              <div className="value">{t.diasRestantes}</div>
            </div>
            <div className="mult">×</div>
            <div>
              <div className="label" style={{ fontSize: 11 }}>valor diário</div>
              <div className="value">{brl(t.valorDiario)}</div>
            </div>
            <div className="mult">=</div>
            <div>
              <div className="label" style={{ fontSize: 11 }}>total previsto</div>
              <div className="total">{brl(previsto)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

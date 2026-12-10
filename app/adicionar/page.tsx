export default function AdicionarPage() {
  const cats = [
    { cls: "in",  letter: "✓", name: "entrada",            ex: "salário, comissão, vales" },
    { cls: "out", letter: "↗", name: "saída",               ex: "gastos fixos, boletos, aluguel" },
    { cls: "di",  letter: "D", name: "diário",              ex: "gastos variáveis, compras" },
    { cls: "ec",  letter: "E", name: "economia",            ex: "reserva, investimento" },
    { cls: "cc",  letter: "C", name: "gastos com cartão",   ex: "gastos ou total da fatura" },
  ];
  return (
    <div>
      <h1 className="page-title">adicionar</h1>
      <div className="add-list">
        {cats.map((c) => (
          <div className="add-cat" key={c.name}>
            <div className={`ico ${c.cls}`}>{c.letter}</div>
            <div className="body">
              <div className="name">{c.name}</div>
              <div className="ex">{c.ex}</div>
            </div>
            <span style={{ marginLeft: "auto", color: "var(--text-muted)" }}>›</span>
          </div>
        ))}
      </div>
    </div>
  );
}

import Link from "next/link";

const ITEMS = [
  { label: "editar perfil", href: "#" },
  { label: "entradas", href: "/menu/entradas" },
  { label: "previsão de orçamento diário", href: "/orcamento" },
  { label: "cartões de crédito", href: "#" },
  { label: "configurações", href: "/configuracoes" },
];

export default function MenuPage() {
  return (
    <div>
      <h1 className="page-title">menu</h1>

      <div className="menu-wrap">
        <div className="profile-card">
          <div className="profile-head">
            <div className="avatar">J</div>
            <div>
              <div className="profile-name">Jean</div>
            </div>
          </div>
          <span className="badge badge-green">
            <span style={{ width: 6, height: 6, background: "var(--green-badge)", borderRadius: "50%" }} />
            assinatura ativa
          </span>
        </div>

        <div className="menu-list">
          {ITEMS.map((i) => (
            <Link className="menu-list-item" key={i.label} href={i.href}>
              <span>{i.label}</span>
              <span className="chev">›</span>
            </Link>
          ))}
          <div className="menu-list-item danger">
            <span>sair</span>
            <span className="chev">›</span>
          </div>
        </div>
      </div>
    </div>
  );
}

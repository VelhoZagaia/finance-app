import Link from "next/link";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

const ITEMS = [
  { label: "editar perfil", href: "/menu/perfil" },
  { label: "entradas", href: "/menu/entradas" },
  { label: "previsão de orçamento diário", href: "/orcamento" },
  { label: "cartões de crédito", href: "#" },
  { label: "configurações", href: "/configuracoes" },
];

export default async function MenuPage() {
  const db = await readDb();
  const { perfil } = db;
  const inicial = (perfil.nome.trim()[0] ?? "?").toUpperCase();

  return (
    <div>
      <h1 className="page-title">menu</h1>

      <div className="menu-wrap">
        <div className="profile-card">
          <div className="profile-head">
            <div className="avatar">
              {perfil.avatar ? <img src={perfil.avatar} alt="foto de perfil" /> : inicial}
            </div>
            <div>
              <div className="profile-name">{perfil.nome}</div>
              {perfil.bio && <div className="profile-bio">{perfil.bio}</div>}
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

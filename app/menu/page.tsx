export default function MenuPage() {
  const items = [
    "editar perfil",
    "previsão de orçamento diário",
    "cartões de crédito",
    "configurações",
    "enviar sugestão",
    "ajuda",
    "indicar a escola do Breno",
    "ir para a comunidade",
    "novidades",
    "termos de uso",
    "política de privacidade",
  ];
  return (
    <div>
      <h1 className="page-title">menu</h1>

      <div className="menu-wrap">
        <div className="profile-card">
          <div className="profile-head">
            <div className="avatar">J</div>
            <div>
              <div className="profile-name">Jean</div>
              <div className="profile-email">acs.rb.jean@gmail.com</div>
            </div>
          </div>
          <span className="badge badge-green">
            <span style={{ width: 6, height: 6, background: "var(--green-badge)", borderRadius: "50%" }} />
            assinatura ativa
          </span>
        </div>

        <div className="menu-list">
          {items.map((i) => (
            <div className="menu-list-item" key={i}>
              <span>{i}</span>
              <span className="chev">›</span>
            </div>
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

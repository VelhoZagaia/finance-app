import { readDb } from "@/lib/db";
import { TAGS } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function TagsPage() {
  const db = await readDb();
  const contagem = new Map<string, number>();
  for (const e of db.entries) {
    if (!e.tag) continue;
    contagem.set(e.tag, (contagem.get(e.tag) ?? 0) + 1);
  }
  // tags conhecidas + tags usadas que não estejam na lista padrão
  const extras = Array.from(contagem.keys())
    .filter((nome) => !TAGS.some((t) => t.nome === nome))
    .map((nome) => ({ nome, cor: "#9ca3af" }));

  return (
    <div>
      <h1 className="page-title page-title-shifted">tags</h1>
      <div className="tags-grid">
        {[...TAGS, ...extras].map((t) => {
          const n = contagem.get(t.nome) ?? 0;
          return (
            <div className="tag-chip" key={t.nome}>
              <span className="dot" style={{ background: t.cor }} />
              <span>{t.nome}</span>
              {n > 0 && <span className="tag-count">{n}</span>}
            </div>
          );
        })}
        <div className="tag-chip" style={{ borderStyle: "dashed", color: "var(--text-soft)" }}>
          <span>+</span>
          <span>nova tag</span>
        </div>
      </div>
    </div>
  );
}

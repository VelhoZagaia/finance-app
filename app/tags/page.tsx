import { TAGS } from "@/lib/data";

export default function TagsPage() {
  return (
    <div>
      <h1 className="page-title">tags</h1>
      <div className="tags-grid">
        {TAGS.map((t) => (
          <div className="tag-chip" key={t.nome}>
            <span className="dot" style={{ background: t.cor }} />
            <span>{t.nome}</span>
          </div>
        ))}
        <div className="tag-chip" style={{ borderStyle: "dashed", color: "var(--text-soft)" }}>
          <span>+</span>
          <span>nova tag</span>
        </div>
      </div>
    </div>
  );
}

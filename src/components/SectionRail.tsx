import { SECTION_INDEX } from "../data/site";
import { scrollBehavior, useActiveSection } from "../lib/hooks";

const IDS = SECTION_INDEX.map((item) => item.id);

export function SectionRail() {
  const active = useActiveSection(IDS);
  const current = SECTION_INDEX.find((item) => item.id === active) ?? SECTION_INDEX[0]!;

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  };

  return (
    <aside className="section-rail" aria-label="页面章节">
      <div className="section-rail__current" aria-live="polite">
        <span>{current.number}</span>
        <strong>{current.label}</strong>
      </div>
      <ol>
        {SECTION_INDEX.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={item.id === active ? "is-active" : ""}
              onClick={() => go(item.id)}
              aria-label={`${item.number} ${item.label}`}
              aria-current={item.id === active ? "true" : undefined}
            >
              <span className="section-rail__tick" aria-hidden="true" />
              <span className="section-rail__num">{item.number}</span>
              <span className="section-rail__label">{item.label}</span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}

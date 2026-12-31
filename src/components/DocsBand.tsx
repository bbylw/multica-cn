import { DOC_CTAS } from "../data/landing";
import { DOCS, docNumber } from "../data/docs";
import { Link } from "../lib/router";
import { SearchIcon, StarMark } from "./icons";

export function DocsBand({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <section className="docs-band">
      <div className="docs-band__star" aria-hidden="true">
        <StarMark />
      </div>
      <div className="container docs-band__inner" data-reveal>
        <div className="docs-band__top">
          <span className="eyebrow eyebrow--ink">
            <StarMark size={11} /> 09 / Handbook · {DOCS.length} 篇
          </span>
          <span className="docs-band__meta">从第一次执行，到整套自托管</span>
        </div>
        <div className="docs-band__row">
          <div>
            <h2>
              读一页，
              <br />
              不如跑通一次。
            </h2>
          </div>
          <div className="docs-band__aside">
            <p>
              手册按“开始、协作、接入与部署、参考”四组整理。每一步都能在工作台里复现：
              从一个智能体、一条任务开始，直到把整套装回自己的机房。
            </p>
            <div className="docs-band__actions">
              <Link to="/docs/quickstart/" className="btn btn--ink btn--lg">
                从快速开始读起
              </Link>
              <button type="button" className="btn btn--outline-ink btn--lg" onClick={onOpenSearch}>
                <SearchIcon size={17} />
                搜索手册
                <kbd>⌘K</kbd>
              </button>
            </div>
          </div>
        </div>

        <div className="docs-band__cards">
          {DOC_CTAS.map((item) => (
            <Link key={item.slug} to={`/docs/${item.slug}/`} className="docs-card">
              <span className="docs-card__num">{docNumber(item.slug)}</span>
              <strong>{item.label}</strong>
              <small>{item.note}</small>
              <span className="docs-card__line" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

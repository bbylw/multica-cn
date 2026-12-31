import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { StarMark } from "../components/icons";
import { Link, usePageMeta } from "../lib/router";

export function NotFound({ onOpenSearch }: { onOpenSearch: () => void }) {
  usePageMeta(
    "页面不存在 · Multica",
    "没有找到这个页面。回到 Multica 工作台或打开手册继续浏览。",
    "/404",
  );
  return (
    <div className="not-found-page">
      <SiteHeader mode="docs" onOpenSearch={onOpenSearch} />
      <main className="not-found">
        <div className="container not-found__inner">
          <div className="not-found__code" aria-hidden="true">
            4<StarMark />4
          </div>
          <span className="eyebrow">
            <StarMark size={11} /> Lost in the board
          </span>
          <h1>这条任务没有负责人。</h1>
          <p>页面可能已经移走，或者地址写错了。回到工作台，或者从手册重新找一条路。</p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--primary btn--lg">
              回到工作台
            </Link>
            <Link to="/docs/" className="btn btn--outline btn--lg">
              打开手册
            </Link>
            <button type="button" className="btn btn--outline btn--lg" onClick={onOpenSearch}>
              搜索手册
            </button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

import { FOOTER_LINKS, SITE } from "../data/site";
import { Link } from "../lib/router";
import { GitHubIcon, StarMark, Wordmark } from "./icons";

type SiteFooterProps = {
  strip?: boolean;
};

export function SiteFooter({ strip = false }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      {strip ? (
        <div className="pre-footer-strip">
          <div className="container pre-footer-strip__inner">
            <span>
              <StarMark size={12} /> Multica {SITE.version}
            </span>
            <span>研发团队的 Agent 工作台</span>
            <a href={SITE.github} target="_blank" rel="noreferrer">
              <GitHubIcon size={15} /> GitHub
            </a>
          </div>
        </div>
      ) : null}
      <div className="container site-footer__top">
        <div className="site-footer__brand">
          <div className="site-footer__mark">
            <StarMark size={18} />
            <span>MULTICA</span>
          </div>
          <p className="site-footer__tagline">
            研发团队的 Agent 工作台。
            <br />
            把编码智能体编进团队，把每一次执行留在自己手里。
          </p>
          <div className="site-footer__meta">
            <span>版本 {SITE.version}</span>
            <span aria-hidden="true">/</span>
            <span>{SITE.released}</span>
            <span aria-hidden="true">/</span>
            <span>Multica License</span>
          </div>
        </div>

        <div className="site-footer__col">
          <h2>手册 · 入门</h2>
          <ul>
            {FOOTER_LINKS.handbook.map((link) => (
              <li key={link.href}>
                <Link to={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__col">
          <h2>手册 · 深入</h2>
          <ul>
            {FOOTER_LINKS.more.map((link) => (
              <li key={link.href}>
                <Link to={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__col">
          <h2>项目</h2>
          <ul>
            <li>
              <a href={SITE.github} target="_blank" rel="noreferrer">
                <GitHubIcon size={14} />
                GitHub
              </a>
            </li>
            <li>
              <a href={SITE.official} target="_blank" rel="noreferrer">
                multica.ai
              </a>
            </li>
            <li>
              <a href={`${SITE.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
                LICENSE
              </a>
            </li>
            <li>
              <a href={`${SITE.github}/blob/main/NOTICE`} target="_blank" rel="noreferrer">
                NOTICE
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer__wordmark" aria-hidden="true">
        <Wordmark height={250} />
      </div>

      <div className="container site-footer__bottom">
        <p>© 2025–2026 Index Labs (Hong Kong) Limited. Multica 以 Multica License 发布。</p>
        <p>
          自托管、改代码、在它之上做东西都可以；准确条款以{" "}
          <a href={`${SITE.github}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
            LICENSE
          </a>{" "}
          为准。
        </p>
      </div>
    </footer>
  );
}

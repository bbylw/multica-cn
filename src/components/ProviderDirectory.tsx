import { useMemo, useRef, useState } from "react";
import { PROVIDER_COUNT, PROVIDERS, type Provider } from "../data/providers";
import { Link } from "../lib/router";
import { CheckIcon, CloseIcon, SearchIcon, StarMark } from "./icons";

type Filter = "all" | "interrupt" | "model" | "mcp";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "interrupt", label: "支持运行中插话" },
  { id: "model", label: "可在 Multica 选模型" },
  { id: "mcp", label: "可管理 MCP" },
];

function matchesFilter(provider: Provider, filter: Filter) {
  if (filter === "interrupt") return Boolean(provider.interrupt);
  if (filter === "model") return provider.model === "full" || provider.model === "mode";
  if (filter === "mcp") return provider.mcp;
  return true;
}

function modelLabel(provider: Provider) {
  if (provider.model === "full") return "在 Multica 选择";
  if (provider.model === "mode") return "选择模式（如 high）";
  return "由运行时管理";
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="provider-detail__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function ProviderDirectory() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedName, setSelectedName] = useState(PROVIDERS[1]!.name);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROVIDERS.filter((provider) => {
      if (!matchesFilter(provider, filter)) return false;
      if (!q) return true;
      return `${provider.name} ${provider.cmd}`.toLowerCase().includes(q);
    });
  }, [query, filter]);

  const selected = filtered.find((provider) => provider.name === selectedName) ?? filtered[0];

  const onGridKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!selected || !filtered.length) return;
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) return;
    let index = filtered.findIndex((provider) => provider.name === selected.name);
    if (index < 0) index = 0;
    if (event.key === "ArrowRight" || event.key === "ArrowDown")
      index = (index + 1) % filtered.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      index = (index - 1 + filtered.length) % filtered.length;
    else if (event.key === "Home") index = 0;
    else index = filtered.length - 1;
    event.preventDefault();
    setSelectedName(filtered[index]!.name);
    requestAnimationFrame(() => {
      const node = gridRef.current?.children[index];
      if (node instanceof HTMLElement) node.focus();
    });
  };

  return (
    <section id="providers" className="section providers">
      <div className="providers__bg" data-num={PROVIDER_COUNT} aria-hidden="true" />
      <div className="container providers__inner" data-reveal>
        <div className="section-head section-head--dark">
          <div className="section-head__label">
            <span className="eyebrow eyebrow--light">
              <StarMark size={11} /> 05 / Agent CLIs
            </span>
            <span className="section-head__count">{PROVIDER_COUNT} 款工具 · 零模型绑定</span>
          </div>
          <div className="section-head__row">
            <h2 className="section-title section-title--light">
              你已经在用的
              <br />
              智能体 CLI，
              <br />
              全都接进同一张看板
            </h2>
            <div className="section-head__aside">
              <p>
                Multica 不自带模型，也不替换你的工具。守护进程在电脑上发现已安装并登录的 CLI，
                为每一款注册一个运行时；换提供方只是切个下拉框，谈不上迁移。
              </p>
              <p className="providers__aside-note">
                Claude Code、Codex、Cursor Agent、Antigravity、OpenCode……
                同一工作区里，不同的智能体可以用不同的 CLI。
              </p>
            </div>
          </div>
        </div>

        <div className="providers__toolbar">
          <label className="providers__search">
            <SearchIcon size={17} />
            <span className="sr-only">搜索智能体 CLI</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="筛选工具名称或命令，例如 Codex、claude…"
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="清空搜索">
                <CloseIcon size={14} />
              </button>
            ) : null}
          </label>
          <div className="providers__filters" role="group" aria-label="筛选条件">
            {FILTERS.map((item) => {
              const count = PROVIDERS.filter((provider) => matchesFilter(provider, item.id)).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={filter === item.id ? "is-active" : ""}
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                  <span>{count}</span>
                </button>
              );
            })}
          </div>
          <span className="providers__count" aria-live="polite">
            {String(filtered.length).padStart(2, "0")} / {PROVIDER_COUNT}
          </span>
        </div>

        {filtered.length ? (
          <>
            <div
              className="provider-grid"
              role="listbox"
              aria-label="受支持的智能体 CLI"
              ref={gridRef}
              onKeyDown={onGridKeyDown}
            >
              {PROVIDERS.map((provider, index) => {
                const visible = filtered.includes(provider);
                if (!visible) return null;
                const isSelected = selected?.name === provider.name;
                return (
                  <button
                    key={provider.name}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    className={`provider-cell${isSelected ? " is-selected" : ""}`}
                    onClick={() => setSelectedName(provider.name)}
                  >
                    <span className="provider-cell__idx">{String(index + 1).padStart(2, "0")}</span>
                    <span className="provider-cell__main">
                      <strong>{provider.name}</strong>
                      <code>{provider.cmd}</code>
                    </span>
                    <span className="provider-cell__flags">
                      {provider.interrupt ? (
                        <span className="provider-flag provider-flag--live">插话</span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {selected ? (
              <div className="provider-detail" aria-live="polite">
                <div className="provider-detail__head">
                  <div>
                    <span className="provider-detail__eyebrow">SELECTED TOOL</span>
                    <h3>{selected.name}</h3>
                    <code className="provider-detail__cmd">
                      <span aria-hidden="true">$</span> {selected.cmd}
                    </code>
                  </div>
                  <div className="provider-detail__badges">
                    <span>
                      <CheckIcon size={12} /> 会话恢复
                    </span>
                    <span className={selected.mcp ? "" : "is-off"}>
                      {selected.mcp ? <CheckIcon size={12} /> : <CloseIcon size={12} />}
                      {selected.mcp ? "可管理 MCP" : "MCP 在工具内配置"}
                    </span>
                    {selected.interrupt ? (
                      <span className="is-live">
                        <i aria-hidden="true" /> 运行中插话 · v{selected.interrupt}
                      </span>
                    ) : (
                      <span className="is-off">
                        <CloseIcon size={12} /> 暂不支持插话
                      </span>
                    )}
                  </div>
                </div>
                <dl className="provider-detail__grid">
                  <DetailRow label="模型来源">{modelLabel(selected)}</DetailRow>
                  <DetailRow label="Skill 注入位置">
                    {selected.skill === "—" ? "由工具自身读取" : <code>{selected.skill}</code>}
                  </DetailRow>
                  <DetailRow label="检测方式">
                    守护进程在 <code>PATH</code> 中查找 <code>{selected.cmd.split(" / ")[0]}</code>
                  </DetailRow>
                  <DetailRow label="接入方式">
                    用工具自己的账号登录；运行时调用它，并把进度写回任务
                  </DetailRow>
                </dl>
              </div>
            ) : null}
          </>
        ) : (
          <div className="providers__empty">
            <p>没有匹配“{query}”的工具。</p>
            <button
              type="button"
              className="btn btn--light btn--sm"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
            >
              清空筛选
            </button>
          </div>
        )}

        <div className="providers__foot">
          <p>
            <strong>不支持 Gemini CLI</strong>
            ，它已从内置工具中移除。插话能力需要工具版本不低于表中要求；其余回复会在当前运行结束后作为新一轮处理。
          </p>
          <Link to="/docs/providers/" className="text-link text-link--light">
            查看 {PROVIDER_COUNT} 款工具的完整差异表
          </Link>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import { DESK_SCENARIOS, type DeskScenario } from "../data/landing";
import { CheckIcon, ClockIcon, StarMark } from "./icons";

type Stage = 1 | 2 | 3;

const STAGE_STEPS = ["派发", "执行", "审核", "完成"] as const;

function stageIndex(stage: Stage) {
  return stage; // stage 1 -> step index 1 ("执行") active, 2 -> 审核, 3 -> 完成
}

function StageRail({ stage }: { stage: Stage }) {
  const active = stageIndex(stage);
  return (
    <ol className="desk-stage" aria-label={`当前进度：${STAGE_STEPS[active]}`}>
      {STAGE_STEPS.map((label, index) => {
        const state = index < active ? "done" : index === active ? "active" : "todo";
        return (
          <li key={label} className={`desk-stage__step is-${state}`}>
            <span className="desk-stage__dot" aria-hidden="true">
              {state === "done" ? <CheckIcon size={10} /> : null}
            </span>
            <span className="desk-stage__label">{label}</span>
            {index < STAGE_STEPS.length - 1 ? (
              <span className="desk-stage__line" aria-hidden="true" />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function DispatchDesk() {
  const [activeId, setActiveId] = useState(DESK_SCENARIOS[0]!.id);
  const scenario: DeskScenario =
    DESK_SCENARIOS.find((item) => item.id === activeId) ?? DESK_SCENARIOS[0]!;
  const [stage, setStage] = useState<Stage>(scenario.startStage);
  const [pulse, setPulse] = useState(0);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setStage(scenario.startStage);
    setPulse((value) => value + 1);
  }, [scenario.id, scenario.startStage]);

  const current = scenario.stages[stage];

  const onRosterKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const order = DESK_SCENARIOS.map((item) => item.id);
    const currentIndex = order.indexOf(activeId);
    let next = currentIndex;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (currentIndex + 1) % order.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (currentIndex - 1 + order.length) % order.length;
    else return;
    event.preventDefault();
    const id = order[next]!;
    setActiveId(id);
    const target = panelRef.current?.querySelector<HTMLButtonElement>(`[data-agent="${id}"]`);
    target?.focus();
  };

  const advance = () => {
    setStage((value) => (value === 1 ? 2 : value === 2 ? 3 : 1));
    setPulse((value) => value + 1);
  };

  const sendBack = () => {
    setStage(1);
    setPulse((value) => value + 1);
  };

  const chipClass =
    current.chip === "执行中" ? "is-running" : current.chip === "审核中" ? "is-review" : "is-done";

  return (
    <div className="desk" ref={panelRef}>
      <div className="desk__top">
        <div className="desk__top-title">
          <StarMark size={13} />
          <span>DISPATCH DESK</span>
          <em>团队工作台</em>
        </div>
        <div className="desk__live">
          <span className="desk__live-dot" aria-hidden="true" />
          LIVE
        </div>
      </div>

      <div className="desk__body">
        <div
          className="desk__roster"
          role="tablist"
          aria-label="选择一名智能体查看它的任务"
          aria-orientation="vertical"
          onKeyDown={onRosterKey}
        >
          <p className="desk__eyebrow">
            <span>ON THE FLOOR</span>
            <span>03</span>
          </p>
          {DESK_SCENARIOS.map((item) => {
            const isActive = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`desk-tab-${item.id}`}
                data-agent={item.id}
                aria-selected={isActive}
                aria-controls="desk-ticket"
                tabIndex={isActive ? 0 : -1}
                className={`desk-roster-item${isActive ? " is-active" : ""}`}
                onClick={() => setActiveId(item.id)}
              >
                <span className={`desk-mono desk-mono--${item.color}`}>{item.monogram}</span>
                <span className="desk-roster-item__main">
                  <span className="desk-roster-item__name">{item.agent}</span>
                  <span className="desk-roster-item__role">{item.role}</span>
                  <span className="desk-roster-item__meta">
                    <span className="desk-roster-item__cli">{item.cli}</span>
                    <span className="desk-roster-item__issue">{item.issue}</span>
                  </span>
                </span>
                <span
                  className={`desk-roster-item__pulse${isActive ? " is-live" : ""}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}

          <div className="desk__human">
            <span className="desk__human-avatar" aria-hidden="true">
              你
            </span>
            <span>
              <strong>人工验收</strong>
              <small>由人决定是否完成</small>
            </span>
            <span className="desk__human-mark" aria-hidden="true">
              <CheckIcon size={11} />
            </span>
          </div>
        </div>

        <div
          className="desk__main"
          id="desk-ticket"
          role="tabpanel"
          aria-labelledby={`desk-tab-${scenario.id}`}
        >
          <article className={`desk-ticket is-${stage}`} key={`${scenario.id}-${stage}-${pulse}`}>
            <header className="desk-ticket__head">
              <div className="desk-ticket__id">
                <span className="desk-ticket__issue">{scenario.issue}</span>
                <span className={`desk-chip ${chipClass}`}>
                  <i aria-hidden="true" />
                  {current.chip}
                </span>
              </div>
              <span className="desk-ticket__assignee">
                {scenario.monogram} · {scenario.agent}
              </span>
            </header>
            <h2 className="desk-ticket__title">{scenario.title}</h2>
            <p className="desk-ticket__headline">{current.headline}</p>

            <StageRail stage={stage} />

            <div className="desk-ticket__thread" aria-live="polite">
              {current.thread.map((message, index) => (
                <div className="desk-message" key={`${message.author}-${index}`}>
                  <span
                    className={`desk-message__avatar${
                      message.author === "你"
                        ? " is-human"
                        : message.author === scenario.agent
                          ? " is-agent"
                          : " is-other"
                    }`}
                    aria-hidden="true"
                  >
                    {message.author === "你" ? "你" : message.author.slice(0, 1)}
                  </span>
                  <div className="desk-message__body">
                    <div className="desk-message__meta">
                      <strong>{message.author}</strong>
                      <span>{message.meta}</span>
                    </div>
                    <p>{message.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="desk-log" aria-label="执行日志摘要">
            <div className="desk-log__head">
              <span>
                <ClockIcon size={12} /> 执行日志
              </span>
              <span>tail -3</span>
            </div>
            <ul key={`${scenario.id}-${stage}-${pulse}-logs`}>
              {current.logs.map((line) => (
                <li key={line}>
                  <span className="desk-log__prompt" aria-hidden="true">
                    ›
                  </span>
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="desk-actions">
            <div className="desk-actions__hint">
              {stage === 1
                ? "智能体正在工作，完成后把结果发到评论。"
                : stage === 2
                  ? "运行已结束，任务进入审核中，等待你拍板。"
                  : "人工验收通过，交付完成。"}
            </div>
            <div className="desk-actions__buttons">
              {current.secondary ? (
                <button type="button" className="desk-btn desk-btn--ghost" onClick={sendBack}>
                  {current.secondary}
                </button>
              ) : null}
              <button
                type="button"
                className={`desk-btn${stage === 2 ? " desk-btn--primary" : " desk-btn--solid"}`}
                onClick={advance}
              >
                {current.primary}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { GOAL_SCENARIOS } from "../data/landing";
import { CheckIcon, StarMark } from "./icons";

export function LeadAgentStudio() {
  const [activeId, setActiveId] = useState(GOAL_SCENARIOS[0]!.id);
  const [approved, setApproved] = useState(false);
  const scenario = GOAL_SCENARIOS.find((item) => item.id === activeId) ?? GOAL_SCENARIOS[0]!;

  const select = (id: string) => {
    setActiveId(id);
    setApproved(false);
  };

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const order = GOAL_SCENARIOS.map((item) => item.id);
    let next = order.indexOf(activeId);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (next + 1) % order.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (next - 1 + order.length) % order.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else return;
    event.preventDefault();
    const root = event.currentTarget;
    const id = order[next]!;
    select(id);
    requestAnimationFrame(() => {
      root.querySelector<HTMLButtonElement>(`[data-goal="${id}"]`)?.focus();
    });
  };

  return (
    <section id="lead-agent" className="section lead" data-reveal>
      <div className="container">
        <div className="section-head">
          <div className="section-head__label">
            <span className="eyebrow">
              <StarMark size={11} /> 06 / Assign by outcome
            </span>
            <span className="section-head__count">项目 · Lead Agent · 共享任务</span>
          </div>
          <div className="section-head__row">
            <h2 className="section-title">
              说清想要的结果，
              <br />
              剩下的交给团队
            </h2>
            <div className="section-head__aside">
              <p>
                在项目里，你不必把活拆成一条条任务。告诉 Lead Agent 目标和边界，
                它来规划、派单、跟进；对话只有你能看到，任务与资源由团队共享。
              </p>
              <div
                className="lead__tabs"
                role="tablist"
                aria-label="选择一个示例目标"
                onKeyDown={onTabKeyDown}
              >
                {GOAL_SCENARIOS.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`lead-tab-${item.id}`}
                    data-goal={item.id}
                    aria-selected={item.id === scenario.id}
                    aria-controls="lead-panel"
                    tabIndex={item.id === scenario.id ? 0 : -1}
                    className={item.id === scenario.id ? "is-active" : ""}
                    onClick={() => select(item.id)}
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {item.tab}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          className="lead-studio"
          id="lead-panel"
          role="tabpanel"
          aria-labelledby={`lead-tab-${scenario.id}`}
          key={scenario.id}
        >
          <div className="lead-studio__seam" aria-hidden="true">
            <span>PRIVATE</span>
            <i />
            <span>SHARED</span>
          </div>

          <div className="lead-chat">
            <header className="lead-panel-head">
              <div>
                <span
                  className="lead-panel-head__dot lead-panel-head__dot--private"
                  aria-hidden="true"
                />
                <strong>你的项目对话</strong>
                <small>只有你和 Lead Agent 能看到</small>
              </div>
              <span className="lead-panel-head__badge">私密</span>
            </header>

            <div className="lead-chat__body" aria-live="polite">
              <div className="lead-bubble lead-bubble--me">
                <span className="lead-bubble__who">你</span>
                <p>{scenario.prompt}</p>
              </div>
              <div className="lead-bubble lead-bubble--agent">
                <span className="lead-bubble__who">
                  <StarMark size={12} /> Lead Agent
                </span>
                <p>{scenario.leadReply}</p>
              </div>
              <div className={`lead-decision${approved ? " is-approved" : ""}`}>
                <span className="lead-decision__tag">{approved ? "已确认" : "需要你拍板"}</span>
                <p>{scenario.decision}</p>
                {approved ? (
                  <div className="lead-decision__done">
                    <CheckIcon size={14} />
                    <span>{scenario.approved}</span>
                  </div>
                ) : (
                  <div className="lead-decision__actions">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => setApproved(true)}
                    >
                      批准并派发
                    </button>
                    <button
                      type="button"
                      className="mini-btn"
                      onClick={() =>
                        select(
                          GOAL_SCENARIOS[
                            (GOAL_SCENARIOS.findIndex((item) => item.id === activeId) + 1) %
                              GOAL_SCENARIOS.length
                          ]!.id,
                        )
                      }
                    >
                      换个目标
                    </button>
                  </div>
                )}
              </div>
            </div>

            <footer className="lead-composer" aria-hidden="true">
              <span>继续告诉 Lead Agent 你的想法…</span>
              <i />
            </footer>
          </div>

          <div className="lead-board">
            <header className="lead-panel-head">
              <div>
                <span
                  className="lead-panel-head__dot lead-panel-head__dot--shared"
                  aria-hidden="true"
                />
                <strong>项目任务</strong>
                <small>团队共享 · 进度自动汇总</small>
              </div>
              <span className="lead-panel-head__badge lead-panel-head__badge--shared">共享</span>
            </header>

            <div className="lead-board__body" aria-live="polite">
              <div className="lead-board__project">
                <span className="lead-board__folder" aria-hidden="true" />
                <div>
                  <strong>示例项目</strong>
                  <small>
                    {scenario.tab} · {approved ? "进行中" : "规划中"}
                  </small>
                </div>
                <span className={`lead-board__status${approved ? " is-live" : ""}`}>
                  <i aria-hidden="true" />
                  {approved ? "进行中" : "等待派发"}
                </span>
              </div>

              <ul className="lead-tasks">
                {scenario.tasks.map((task, index) => (
                  <li
                    key={task.id}
                    className={approved ? "is-approved" : ""}
                    style={{ transitionDelay: `${index * 60}ms` }}
                  >
                    <div className="lead-task__top">
                      <span className="lead-task__id">{task.id}</span>
                      <span className={`lead-task__state${approved ? " is-live" : ""}`}>
                        {approved ? "已派发" : "待派发"}
                      </span>
                    </div>
                    <h3>{task.title}</h3>
                    <div className="lead-task__foot">
                      <span className="lead-task__assignee">
                        <span
                          className={`cap-avatar cap-avatar--${index === 0 ? "orange" : "olive"}`}
                          aria-hidden="true"
                        >
                          {task.assignee.slice(0, 1)}
                        </span>
                        <span>
                          <strong>{task.assignee}</strong>
                          <small>{task.cli}</small>
                        </span>
                      </span>
                      <span className="lead-task__tag">{task.tag}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="lead-board__foot">
                <span>{approved ? "LIVE" : "DRAFT"}</span>
                <p>
                  {approved
                    ? "任务已创建并进入共享项目；每条任务的运行和评论都可点开核对。"
                    : "批准后，任务会被创建到项目里，并派给对应成员。"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="lead__footnote">
          示例目标取自工作台里的真实任务场景；实际拆解由 Lead Agent
          根据项目概览、资源与成员配置决定。
        </p>
      </div>
    </section>
  );
}

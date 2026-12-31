import { useRef, useState } from "react";
import { LIFECYCLE_STEPS } from "../data/landing";
import { CheckIcon, StarMark } from "./icons";

export function Lifecycle() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const step = LIFECYCLE_STEPS[activeIndex]!;

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next = activeIndex;
    if (event.key === "ArrowRight") next = (activeIndex + 1) % LIFECYCLE_STEPS.length;
    else if (event.key === "ArrowLeft")
      next = (activeIndex - 1 + LIFECYCLE_STEPS.length) % LIFECYCLE_STEPS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = LIFECYCLE_STEPS.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    const id = LIFECYCLE_STEPS[next]!.id;
    tabsRef.current?.querySelector<HTMLButtonElement>(`[data-step="${id}"]`)?.focus();
  };

  return (
    <section id="lifecycle" className="section lifecycle" data-reveal>
      <div className="container">
        <div className="section-head">
          <div className="section-head__label">
            <span className="eyebrow">
              <StarMark size={11} /> 02 / How a run moves
            </span>
            <span className="section-head__count">四次交接 · 一条链路</span>
          </div>
          <div className="section-head__row">
            <h2 className="section-title">
              一条任务，
              <br />
              如何穿过工作台
            </h2>
            <div className="section-head__aside">
              <p>
                从一句指派到一次可验收的交付，中间发生的事都落在同一条任务上。
                点开每一站，看看你、Multica、守护进程和智能体各自接过了什么。
              </p>
              <div className="lifecycle__quote">
                <span className="lifecycle__quote-mark" aria-hidden="true" />
                <p>
                  运行结束，
                  <br />
                  <strong>不等于任务完成。</strong>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="lifecycle__steps"
          role="tablist"
          aria-label="一次运行的四个阶段"
          ref={tabsRef}
          onKeyDown={onKeyDown}
        >
          {LIFECYCLE_STEPS.map((item, index) => {
            const isActive = index === activeIndex;
            const isDone = index < activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`lifecycle-tab-${item.id}`}
                data-step={item.id}
                aria-selected={isActive}
                aria-controls="lifecycle-panel"
                tabIndex={isActive ? 0 : -1}
                className={`lifecycle-step${isActive ? " is-active" : ""}${isDone ? " is-done" : ""}`}
                onClick={() => setActiveIndex(index)}
              >
                <span className="lifecycle-step__top">
                  <span className="lifecycle-step__num">{item.number}</span>
                  <span className="lifecycle-step__latin">{item.latin}</span>
                  <span className="lifecycle-step__state" aria-hidden="true">
                    {isDone ? <CheckIcon size={13} /> : null}
                  </span>
                </span>
                <span className="lifecycle-step__title">{item.title}</span>
                <span className="lifecycle-step__line" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div
          className="lifecycle__panel"
          id="lifecycle-panel"
          role="tabpanel"
          aria-labelledby={`lifecycle-tab-${step.id}`}
        >
          <div className="lifecycle-copy" key={step.id}>
            <span className="lifecycle-copy__actor">
              <i aria-hidden="true" />
              {step.actor}
            </span>
            <h3>{step.title}</h3>
            <p>{step.summary}</p>
            <div className="lifecycle-copy__ctrl">
              <button
                type="button"
                className="mini-btn"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + LIFECYCLE_STEPS.length) % LIFECYCLE_STEPS.length,
                  )
                }
              >
                上一站
              </button>
              <button
                type="button"
                className="mini-btn mini-btn--dark"
                onClick={() => setActiveIndex((activeIndex + 1) % LIFECYCLE_STEPS.length)}
              >
                下一站
              </button>
              <span className="lifecycle-copy__index">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(LIFECYCLE_STEPS.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          <div className="lifecycle-slip" key={`slip-${step.id}`}>
            <div className="lifecycle-slip__head">
              <span>STATE SLIP</span>
              <span>{step.slipTitle}</span>
            </div>
            <dl>
              {step.slipRows.map((row) => (
                <div key={row.key}>
                  <dt>{row.key}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="lifecycle-slip__stamp" aria-hidden="true">
              <span>{step.number}</span>
            </div>
          </div>

          <div className="lifecycle-code" key={`code-${step.id}`}>
            <div className="lifecycle-code__bar">
              <span>TRACE</span>
              <span>{step.latin.toLowerCase()}.log</span>
            </div>
            <pre tabIndex={0} aria-label={`${step.title} 执行记录`}>
              <code>
                {step.code.map((line, index) => (
                  <span key={line} className="lifecycle-code__line">
                    <i aria-hidden="true">{String(index + 1).padStart(2, "0")}</i>
                    {line}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

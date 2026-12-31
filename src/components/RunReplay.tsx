import { useEffect, useRef, useState } from "react";
import { REPLAY_META, REPLAY_STEPS } from "../data/landing";
import { prefersReducedMotion } from "../lib/hooks";
import { Link } from "../lib/router";
import { CheckIcon, PauseIcon, PlayIcon, ShieldIcon, StarMark } from "./icons";

function toolBadge(tool: string) {
  if (tool === "Bash") return "$";
  if (tool === "Read" || tool === "Write" || tool === "Edit") return "±";
  if (tool === "Grep") return "/";
  if (tool === "Start") return "0";
  if (tool === "Thinking") return "…";
  return "·";
}

export function RunReplay() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const listRef = useRef<HTMLOListElement | null>(null);
  const step = REPLAY_STEPS[index]!;

  useEffect(() => {
    if (!playing) return;
    if (prefersReducedMotion()) {
      setPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setIndex((value) => {
        if (value >= REPLAY_STEPS.length - 1) {
          setPlaying(false);
          return value;
        }
        return value + 1;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>(".is-active");
    if (active && playing) {
      active.scrollIntoView({
        block: "nearest",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  }, [index, playing]);

  const togglePlay = () => {
    if (!playing && index >= REPLAY_STEPS.length - 1) setIndex(0);
    setPlaying((value) => !value);
  };

  const reset = () => {
    setPlaying(false);
    setIndex(0);
  };

  return (
    <section id="run-replay" className="section replay">
      <div className="container replay__inner" data-reveal>
        <div className="section-head section-head--dark">
          <div className="section-head__label">
            <span className="eyebrow eyebrow--light">
              <StarMark size={11} /> 07 / Run replay
            </span>
            <span className="section-head__count">一次运行 · 13 个可回放步骤</span>
          </div>
          <div className="section-head__row">
            <h2 className="section-title section-title--light">
              这活哪个智能体动过？
              <br />
              它到底跑了什么？
            </h2>
            <div className="section-head__aside">
              <p>
                点开一条运行，每一次工具调用、命令和报错都带时间戳。下面这段回放来自 ACM-142：
                从写下计划，到测试失败、定位取整问题，再到重跑通过。
              </p>
              <div className="replay__totals">
                <div>
                  <strong>$1.61</strong>
                  <span>该任务累计花费</span>
                </div>
                <div>
                  <strong>6.9M</strong>
                  <span>累计 Token</span>
                </div>
                <div>
                  <strong>42m 24s</strong>
                  <span>Agent 累计时间</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="replay-window">
          <header className="replay-window__head">
            <div className="replay-window__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className="replay-window__title">
              <span className="replay-window__issue">{REPLAY_META.issue}</span>
              <strong>{REPLAY_META.title}</strong>
            </div>
            <div className="replay-window__agent">
              <span className="cap-avatar cap-avatar--orange" aria-hidden="true">
                B
              </span>
              {REPLAY_META.agent} · {REPLAY_META.cli}
            </div>
            <div className="replay-window__ctrl">
              <button
                type="button"
                className="replay-btn replay-btn--play"
                onClick={togglePlay}
                aria-label={playing ? "暂停回放" : "播放回放"}
              >
                {playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
                {playing ? "暂停" : index >= REPLAY_STEPS.length - 1 ? "重播" : "回放"}
              </button>
              <button type="button" className="replay-btn" onClick={reset}>
                回到开头
              </button>
            </div>
          </header>

          <div className="replay-window__meta">
            <span>
              <i>耗时</i> {REPLAY_META.duration}
            </span>
            <span>
              <i>步骤</i> {REPLAY_META.steps}
            </span>
            <span>
              <i>产物</i> {REPLAY_META.files}
            </span>
            <span>
              <i>命令</i> {REPLAY_META.commands}
            </span>
            <div className="replay-window__progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${(index + 1) / REPLAY_STEPS.length})` }} />
            </div>
          </div>

          <div className="replay-window__body">
            <div className="replay-list-wrap">
              <ol className="replay-list" ref={listRef} aria-label="运行步骤">
                {REPLAY_STEPS.map((item, i) => (
                  <li key={`${item.time}-${item.tool}-${i}`}>
                    <button
                      type="button"
                      className={`replay-step${i === index ? " is-active" : ""}${item.tone ? ` is-${item.tone}` : ""}`}
                      aria-current={i === index ? "step" : undefined}
                      onClick={() => {
                        setIndex(i);
                        setPlaying(false);
                      }}
                    >
                      <span className="replay-step__time">{item.time}</span>
                      <span className="replay-step__tool">
                        <i aria-hidden="true">{toolBadge(item.tool)}</i>
                        {item.tool}
                      </span>
                      <span className="replay-step__label">{item.label}</span>
                      <span className="replay-step__dur">{item.duration ?? ""}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <div className="replay-detail" aria-live="polite" key={`${index}-${step.tool}`}>
              <div className="replay-detail__head">
                <span className="replay-detail__time">{step.time}</span>
                <span className="replay-detail__tool">
                  {toolBadge(step.tool)} {step.tool}
                </span>
                {step.duration ? <span className="replay-detail__dur">{step.duration}</span> : null}
              </div>
              <h3>{step.label}</h3>
              <p className="replay-detail__desc">{step.detail}</p>

              {step.input ? (
                <div className="replay-detail__block">
                  <span className="replay-detail__block-label">INPUT</span>
                  <pre tabIndex={0}>
                    <code>{step.input}</code>
                  </pre>
                </div>
              ) : null}
              {step.output ? (
                <div
                  className={`replay-detail__block${step.tone === "fail" ? " is-fail" : " is-pass"}`}
                >
                  <span className="replay-detail__block-label">
                    RESULT
                    {step.tone === "fail" ? (
                      <em>FAILED</em>
                    ) : step.tone === "pass" ? (
                      <em>PASSED</em>
                    ) : null}
                  </span>
                  <pre tabIndex={0}>
                    <code>{step.output}</code>
                  </pre>
                </div>
              ) : null}
              {!step.input && !step.output ? (
                <div className="replay-detail__note">
                  <span>{step.tone === "note" ? "THINKING OUT LOUD" : "STEP DETAIL"}</span>
                  <p>
                    {step.tool === "Read"
                      ? "读取文件内容用于推理，输入与输出会计入执行日志。"
                      : step.tool === "Grep"
                        ? "按模式搜索代码，结果摘要与耗时保留在日志里。"
                        : step.tool === "Write" || step.tool === "Edit"
                          ? "对工作目录做出的修改会出现在产物摘要中，等待后续步骤验证。"
                          : "这条记录来自智能体的进展说明，会写回任务时间线。"}
                  </p>
                </div>
              ) : null}

              <footer className="replay-detail__foot">
                <span>
                  步骤 {index + 1} / {REPLAY_STEPS.length}
                </span>
                <span>工具调用与输出均保留在本次运行中</span>
              </footer>
            </div>
          </div>
        </div>

        <div className="replay-trust">
          <article>
            <span className="replay-trust__icon">
              <CheckIcon size={17} />
            </span>
            <div>
              <h3>人来验收，不让人缺席</h3>
              <p>智能体交付后任务默认进入审核中，不直接进 main。上不上线，由你验收。</p>
              <Link to="/docs/issues/">任务状态与完成规则</Link>
            </div>
          </article>
          <article>
            <span className="replay-trust__icon">
              <ShieldIcon size={17} />
            </span>
            <div>
              <h3>权限与日志分开管</h3>
              <p>
                Access
                决定谁能运行；开启“限制查看工具详情”后，非管理者只能看到调用了什么、耗时多久。
              </p>
              <Link to="/docs/security/">权限与安全模型</Link>
            </div>
          </article>
          <article>
            <span className="replay-trust__icon">
              <StarMark size={16} />
            </span>
            <div>
              <h3>边界是运行守护进程的用户</h3>
              <p>
                Multica 不承诺文件系统沙箱。把守护进程放进专用 Unix 用户、容器或虚拟机里，才是隔离。
              </p>
              <Link to="/docs/security/">查看推荐部署方式</Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

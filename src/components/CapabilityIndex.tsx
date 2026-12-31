import { useState } from "react";
import { CAPABILITIES, type Capability } from "../data/landing";
import { CheckIcon, MinusIcon, PlusIcon, StarMark } from "./icons";

function CapabilityVisual({ kind }: { kind: Capability["visual"] }) {
  if (kind === "pool") {
    return (
      <div className="cap-visual cap-visual--pool" aria-hidden="true">
        <div className="cap-pool__row">
          <span className="cap-avatar cap-avatar--orange">B</span>
          <span className="cap-avatar cap-avatar--olive">R</span>
          <span className="cap-avatar cap-avatar--ink">Q</span>
          <span className="cap-pool__dash" />
          <span className="cap-pool__chip">3 名智能体</span>
        </div>
        <div className="cap-access">
          <span>仅自己</span>
          <span className="is-on">整个工作区</span>
          <span>指定成员</span>
        </div>
        <p className="cap-visual__note">Access 决定谁可以运行它</p>
      </div>
    );
  }
  if (kind === "squad") {
    return (
      <div className="cap-visual cap-visual--squad" aria-hidden="true">
        <div className="cap-squad">
          <div className="cap-squad__lead">
            <span className="cap-avatar cap-avatar--orange">L</span>
            <div>
              <strong>队长 · Engineer</strong>
              <small>读取任务与花名册</small>
            </div>
          </div>
          <span className="cap-squad__fork" />
          <div className="cap-squad__members">
            <span>
              <span className="cap-avatar cap-avatar--olive">R</span>Reviewer
            </span>
            <span>
              <span className="cap-avatar cap-avatar--ink">D</span>Docs
            </span>
            <span>
              <span className="cap-avatar cap-avatar--human">人</span>Maya
            </span>
          </div>
        </div>
        <p className="cap-visual__note">派活轮结束即停，成员回复会唤醒队长</p>
      </div>
    );
  }
  if (kind === "lead") {
    return (
      <div className="cap-visual cap-visual--lead" aria-hidden="true">
        <div className="cap-bubble cap-bubble--me">先给我一个能试的版本，别急着上线。</div>
        <div className="cap-bubble cap-bubble--lead">
          <span className="cap-bubble__who">
            <StarMark size={10} /> Lead Agent
          </span>
          拆成两条：Engineer 实现，Reviewer 核对。上线前回来请你确认。
        </div>
        <div className="cap-lead__tasks">
          <span>
            <i>ACM-32</i> CSV 导出
          </span>
          <span>
            <i>ACM-33</i> 核对文件
          </span>
        </div>
      </div>
    );
  }
  if (kind === "autopilot") {
    return (
      <div className="cap-visual cap-visual--autopilot" aria-hidden="true">
        <div className="cap-cron">
          <code>0 9 * * 1-5</code>
          <span>Asia/Shanghai</span>
        </div>
        <div className="cap-week">
          {["一", "二", "三", "四", "五", "六", "日"].map((day, index) => (
            <span key={day} className={index < 5 ? "is-on" : ""}>
              <i>{day}</i>
              <b>{index < 5 ? "09:00" : "—"}</b>
            </span>
          ))}
        </div>
        <p className="cap-visual__note">也可以接 Webhook，支持事件过滤与幂等键</p>
      </div>
    );
  }
  if (kind === "skill") {
    return (
      <div className="cap-visual cap-visual--skill" aria-hidden="true">
        <div className="cap-skill">
          <div className="cap-skill__file">
            <span>SKILL.md</span>
            <small>release-checklist</small>
          </div>
          <ul>
            <li>
              <CheckIcon size={11} /> 发布前核对清单
            </li>
            <li>
              <CheckIcon size={11} /> 回归测试步骤
            </li>
            <li>
              <CheckIcon size={11} /> 回滚手册与联系人
            </li>
          </ul>
        </div>
        <div className="cap-skill__mounts">
          <span>挂载到 Builder</span>
          <span>挂载到 Reviewer</span>
          <span>挂载到 QA</span>
        </div>
      </div>
    );
  }
  return (
    <div className="cap-visual cap-visual--trace" aria-hidden="true">
      <ul className="cap-trace">
        <li>
          <span>+00:58</span>
          <b>Grep</b>
          <em>api/</em>
          <i>1.6s</i>
        </li>
        <li>
          <span>+08:15</span>
          <b>Bash</b>
          <em>Run the API tests</em>
          <i>30s</i>
        </li>
        <li className="is-fail">
          <span>+08:45</span>
          <b>FAIL</b>
          <em>TestLimiter_RetryAfter</em>
          <i>1 failed</i>
        </li>
        <li className="is-pass">
          <span>+10:27</span>
          <b>Bash</b>
          <em>Run the API tests</em>
          <i>26s</i>
        </li>
      </ul>
      <p className="cap-visual__note">13 步全部带时间戳，可回放、可重试</p>
    </div>
  );
}

export function CapabilityIndex() {
  const [openId, setOpenId] = useState<string | null>(CAPABILITIES[0]!.id);

  return (
    <section id="capabilities" className="section capabilities" data-reveal>
      <div className="container capabilities__layout">
        <div className="capabilities__intro">
          <span className="eyebrow">
            <StarMark size={11} /> 04 / Capability index
          </span>
          <h2 className="section-title">
            一张看板，
            <br />
            六种工作方式
          </h2>
          <p className="capabilities__lead">
            从共享智能体池到可回放的执行日志，Multica
            把“和智能体一起工作”拆成六个可以单独落地、也能叠加使用的动作。
          </p>
          <div className="capabilities__aside">
            <span>使用方式</span>
            <p>点开任意编号，查看它在工作台里的实际形态。</p>
          </div>
        </div>

        <div className="cap-list">
          {CAPABILITIES.map((item) => {
            const open = openId === item.id;
            return (
              <div key={item.id} className={`cap-row${open ? " is-open" : ""}`}>
                <h3>
                  <button
                    type="button"
                    id={`cap-btn-${item.id}`}
                    aria-expanded={open}
                    aria-controls={`cap-panel-${item.id}`}
                    onClick={() => setOpenId(open ? null : item.id)}
                  >
                    <span className="cap-row__num">{item.number}</span>
                    <span className="cap-row__title">
                      <strong>{item.title}</strong>
                      <small>{item.latin}</small>
                    </span>
                    <span className="cap-row__icon" aria-hidden="true">
                      {open ? <MinusIcon size={16} /> : <PlusIcon size={16} />}
                    </span>
                  </button>
                </h3>
                {open ? (
                  <div
                    className="cap-row__panel"
                    id={`cap-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`cap-btn-${item.id}`}
                  >
                    <div className="cap-row__copy">
                      <p className="cap-row__summary">{item.summary}</p>
                      <ul>
                        {item.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                    <CapabilityVisual kind={item.visual} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

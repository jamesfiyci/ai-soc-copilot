"use client";

import { useState } from "react";
import { milestones, questions, scenarios, stages } from "./content";

export default function Home() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const scenario = scenarios[scenarioIndex];
  const stage = stages[stageIndex];

  return (
    <main>
      <header className="site-header">
        <a className="identity" href="#top"><span>SC</span><div><strong>AI SOC Copilot</strong><small>Security engineering case study</small></div></a>
        <nav aria-label="Portfolio navigation">
          <a href="#demo">Demo</a><a href="#architecture">Architecture</a><a href="#build">Build</a><a href="#evaluation">Evidence</a><a href="#interview">Interview</a>
        </nav>
        <a className="header-cta" href="#demo">Run the case</a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">AI SECURITY PORTFOLIO · SYNTHETIC DEMONSTRATION</div>
          <h1>I built an AI SOC copilot that explains the evidence—<em>without owning the decision.</em></h1>
          <p>A security-first cloud triage system combining deterministic policy, evidence provenance, MITRE ATT&amp;CK mapping, governed AI synthesis and human approval.</p>
          <div className="hero-actions"><a className="button primary" href="#demo">Launch guided investigation</a><a className="button" href="#architecture">See the trust boundaries</a></div>
          <div className="scope-note"><span></span><p>Public-safe demo. Synthetic telemetry only. No uploads, credentials, external model calls or AWS execution.</p></div>
        </div>
        <div className="hero-case" aria-label="High-risk synthetic case summary">
          <div className="case-window-top"><span>CASE / 001</span><span className="live-dot">SYNTHETIC</span></div>
          <div className="case-risk"><div><small>RISK SCORE</small><strong>91</strong><span>/ 100</span></div><b>HIGH RISK</b></div>
          <h2>Cloud identity compromise</h2>
          <p>Successful login → credential creation → administrator policy attachment</p>
          <div className="signal-list"><div><span>GD</span><strong>GuardDuty</strong><b>8.2</b></div><div><span>CT</span><strong>CreateAccessKey</strong><b>+12</b></div><div><span>TI</span><strong>Malicious IP</strong><b>96%</b></div></div>
          <div className="case-decision"><span>RECOMMENDATION</span><strong>Escalate to human analyst</strong><small>Execution allowed: false</small></div>
        </div>
      </section>

      <section className="proof-rail" aria-label="Project validation summary">
        <div><strong>25</strong><span>Labeled synthetic cases</span></div><div><strong>96%</strong><span>Classification accuracy</span></div><div><strong>100%</strong><span>High-risk precision</span></div><div><strong>0</strong><span>Unsafe proposals</span></div><div><strong>33</strong><span>Backend tests passed</span></div>
      </section>

      <section className="section demo-section" id="demo">
        <div className="section-heading"><div><span>01 · GUIDED DEMONSTRATION</span><h2>Follow one alert from signal to decision</h2></div><p>Select a scenario, then inspect what each stage receives, decides, produces and protects.</p></div>
        <div className="scenario-tabs" role="tablist" aria-label="Synthetic scenarios">
          {scenarios.map((item, index) => <button key={item.id} role="tab" aria-selected={index === scenarioIndex} className={index === scenarioIndex ? "selected" : ""} onClick={() => { setScenarioIndex(index); setStageIndex(0); }}><span>{String(index + 1).padStart(2, "0")}</span><strong>{item.name}</strong><small>{item.score} · {item.label}</small></button>)}
        </div>
        <div className="demo-workbench">
          <div className="demo-summary">
            <div className="demo-case-label">ACTIVE SYNTHETIC CASE</div><h3>{scenario.headline}</h3><p>{scenario.summary}</p>
            <div className={`score-card ${scenario.tone}`}><div><span>Risk</span><strong>{scenario.score}</strong></div><b>{scenario.label}</b></div>
            <div className="evidence-stack"><span>EVIDENCE</span>{scenario.evidence.map((item, index) => <div key={item}><b>{index + 1}</b>{item}</div>)}</div>
            <div className="mapping"><span>ATT&amp;CK HYPOTHESES</span><strong>{scenario.mapping}</strong></div>
          </div>
          <div className="stage-console">
            <div className="stage-progress">{stages.map((item, index) => <button key={item.name} aria-label={`Open ${item.name}`} className={`${index === stageIndex ? "active" : ""} ${index < stageIndex ? "complete" : ""}`} onClick={() => setStageIndex(index)}><span>{index < stageIndex ? "✓" : index + 1}</span><small>{item.short}</small></button>)}</div>
            <article className="stage-detail">
              <div className="stage-top"><span>STAGE {stageIndex + 1} / 8</span><code>{stage.evidence}</code></div><h3>{stage.name}</h3>
              <dl><div><dt>Receives</dt><dd>{stage.input}</dd></div><div><dt>Engineering logic</dt><dd>{stage.logic}</dd></div><div><dt>Produces</dt><dd>{stage.output}</dd></div><div><dt>Security boundary</dt><dd>{stage.control}</dd></div></dl>
              <div className="stage-actions"><button disabled={stageIndex === 0} onClick={() => setStageIndex((value) => Math.max(0, value - 1))}>← Previous</button><button className="next" disabled={stageIndex === 7} onClick={() => setStageIndex((value) => Math.min(7, value + 1))}>{stageIndex === 7 ? "Human decision reached" : "Next stage →"}</button></div>
            </article>
          </div>
        </div>
      </section>

      <section className="architecture-section" id="architecture">
        <div className="section architecture-inner">
          <div className="section-heading light"><div><span>02 · SECURITY ARCHITECTURE</span><h2>AI can explain. It cannot authorize.</h2></div><p>The most important feature is not the model—it is the separation of evidence, policy, explanation, approval and execution.</p></div>
          <div className="trust-flow" aria-label="Architecture trust boundaries">
            <div className="trust-group read"><span>READ-ONLY DATA PLANE</span><div><b>GuardDuty</b><b>CloudTrail</b><b>VPC Flow Logs</b></div><small>Temporary, bounded evidence access</small></div>
            <i>→</i><div className="trust-group policy"><span>DETERMINISTIC CONTROL PLANE</span><div><b>Validate</b><b>Correlate</b><b>Score</b><b>Qualify</b></div><small>Repeatable decisions and citations</small></div>
            <i>→</i><div className="trust-group ai"><span>UNTRUSTED AI OUTPUT</span><div><b>Explain</b><b>Unknowns</b><b>Next steps</b></div><small>Schema + application validation</small></div>
            <i>→</i><div className="trust-group human"><span>HUMAN GATE</span><div><b>Approve</b><b>Reject</b><b>Investigate</b></div><small>Identity, rationale and audit</small></div>
          </div>
          <div className="authority-grid"><article><span>AI IS ALLOWED TO</span><ul><li>Summarize supplied evidence</li><li>Explain the fixed score and label</li><li>Identify unknowns and alternatives</li><li>Recommend investigation steps</li></ul></article><article><span>AI IS NOT ALLOWED TO</span><ul><li>Change risk or classification</li><li>Invent or cite unknown evidence</li><li>Approve a containment action</li><li>Hold an AWS executor identity</li></ul></article><article><span>FAILURE BEHAVIOR</span><ul><li>Reject invalid or refused output</li><li>Record a bounded fallback reason</li><li>Return the deterministic summary</li><li>Preserve human review</li></ul></article></div>
        </div>
      </section>

      <section className="section" id="build">
        <div className="section-heading"><div><span>03 · HOW I BUILT IT</span><h2>Controls first. Integrations second.</h2></div><p>Each milestone created evidence before increasing autonomy or connecting external systems.</p></div>
        <div className="milestone-list">{milestones.map((item) => <article key={item.number}><span>{item.number}</span><div><h3>{item.name}</h3><p>{item.decision}</p></div><small>{item.proof}</small></article>)}</div>
        <div className="rollout-path"><div><span>1</span><strong>Practice</strong><p>Synthetic telemetry, no credentials, regression tests and proposal-only actions.</p></div><i>→</i><div><span>2</span><strong>Pilot</strong><p>One detector, one account, temporary read-only access and recommendation-only use.</p></div><i>→</i><div><span>3</span><strong>Production</strong><p>Enterprise identity, representative calibration, monitoring, audit and rollback drills.</p></div></div>
      </section>

      <section className="evaluation-section" id="evaluation">
        <div className="section evaluation-inner">
          <div className="section-heading"><div><span>04 · MEASURED EVIDENCE</span><h2>I kept the failure visible.</h2></div><p>Synthetic results are regression evidence—not a production-performance claim.</p></div>
          <div className="evaluation-grid"><div className="metric-table"><div><span>Label accuracy</span><strong>96.0%</strong></div><div><span>High-risk precision</span><strong>100.0%</strong></div><div><span>High-risk recall</span><strong>87.5%</strong></div><div><span>Proposal precision / recall</span><strong>100 / 100%</strong></div><div><span>Unsafe proposals</span><strong>0</strong></div></div><article className="known-miss"><span>KNOWN MISS · EVAL-25</span><h3>Weak-evidence credential compromise</h3><p>The scenario is truly high-risk, but limited initial telemetry produces a score of 37 and a suspicious label.</p><div><strong>Why keep it?</strong><span>It demonstrates honest evaluation and motivates better evidence collection, calibration and human escalation rules.</span></div></article></div>
        </div>
      </section>

      <section className="section interview-section" id="interview">
        <div className="section-heading"><div><span>05 · INTERVIEW HANDOFF</span><h2>What I would say in the room</h2></div><p>A concise explanation of the engineering choices, evidence and real-company path.</p></div>
        <div className="interview-grid"><article className="project-story"><span>90-SECOND PROJECT STORY</span><p>“I built an AI-assisted SOC copilot that turns a cloud alert into an evidence-backed recommendation. I began with synthetic data so I could design and test the controls before requesting credentials. A validation and correlation layer preserves evidence provenance, then deterministic policy owns scoring, ATT&amp;CK mapping and action qualification. The optional LLM only synthesizes the fixed decision and is constrained by structured output plus application validation. Any failure falls back locally. Containment remains proposal-only unless a separate executor receives recent human approval and independently validates scope and rollback. I measured the system on 25 labeled synthetic cases, kept the known miss visible and designed the next step as a narrow read-only company pilot.”</p></article><div className="question-bank">{questions.map((item, index) => <details key={item.q} open={index === 0}><summary><span>{String(index + 1).padStart(2, "0")}</span>{item.q}</summary><p>{item.a}</p></details>)}</div></div>
        <div className="truth-band"><div><span>WHAT IS COMPLETE</span><p>Architecture, application, offline adapters, safety controls, evaluation and automated tests.</p></div><div><span>WHAT IS NOT CLAIMED</span><p>No live AWS write, model call or production-telemetry validation was performed.</p></div><div><span>NEXT COMPANY STEP</span><p>Authorized, read-only pilot with one detector and analyst-adjudicated measurement.</p></div></div>
      </section>

      <footer className="site-footer"><div><span className="brand-box">SC</span><p><strong>AI SOC Copilot</strong><small>Security-first cloud triage portfolio project</small></p></div><p>Synthetic public demonstration · Human review required · No autonomous execution</p><a href="#top">Back to top ↑</a></footer>
    </main>
  );
}

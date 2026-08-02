"use client";

import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { designDecisions, milestones, scenarios, stages } from "./content";
import { explainerChapters, explainerDuration, explainerStarts } from "./explainer";
import { analyzeTelemetry, sampleBundles, TelemetryBundle, validateTelemetry } from "./telemetry";

const MAX_FILE_BYTES = 1_000_000;

export default function Home() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [telemetryBundle, setTelemetryBundle] = useState<TelemetryBundle>(sampleBundles[0]);
  const [telemetryStage, setTelemetryStage] = useState(0);
  const [telemetryError, setTelemetryError] = useState("");
  const [telemetryFile, setTelemetryFile] = useState("Built-in realistic synthetic case");
  const [explainerPlayhead, setExplainerPlayhead] = useState(0);
  const [explainerPlaying, setExplainerPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const scenario = scenarios[scenarioIndex];
  const stage = stages[stageIndex];
  const telemetryAnalysis = useMemo(() => analyzeTelemetry(telemetryBundle), [telemetryBundle]);
  const telemetryEvents = useMemo(() => [...telemetryBundle.events].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp)), [telemetryBundle]);
  const maxSourceCount = Math.max(1, ...telemetryAnalysis.sourceCounts.map((item) => item.count));
  const explainerChapterIndex = explainerStarts.reduce((active, start, index) => explainerPlayhead >= start ? index : active, 0);
  const explainerChapter = explainerChapters[explainerChapterIndex];
  const chapterProgress = Math.min(100, Math.max(0, (explainerPlayhead - explainerStarts[explainerChapterIndex]) / explainerChapter.duration * 100));

  useEffect(() => {
    if (!explainerPlaying) return;
    const timer = window.setInterval(() => {
      setExplainerPlayhead((current) => {
        const next = Math.min(explainerDuration, current + 0.25);
        if (next >= explainerDuration) window.setTimeout(() => setExplainerPlaying(false), 0);
        return next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [explainerPlaying]);

  useEffect(() => {
    if (!voiceEnabled || !explainerPlaying || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(explainerChapter.narration);
    speech.rate = 0.95;
    speech.pitch = 1;
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [explainerChapter.narration, explainerPlaying, voiceEnabled]);

  function formatVideoTime(seconds: number) {
    const whole = Math.floor(seconds);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  }

  function toggleExplainer() {
    if (explainerPlayhead >= explainerDuration) setExplainerPlayhead(0);
    setExplainerPlaying((playing) => !playing);
  }

  function openExplainerChapter(index: number) {
    setExplainerPlayhead(explainerStarts[index]);
    setExplainerPlaying(false);
  }

  function loadTelemetrySample(bundle: TelemetryBundle) {
    setTelemetryBundle(bundle);
    setTelemetryStage(0);
    setTelemetryError("");
    setTelemetryFile("Built-in realistic synthetic case");
  }

  async function uploadTelemetry(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setTelemetryError("File rejected: the public lab limit is 1 MB.");
      event.target.value = "";
      return;
    }
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      const validated = validateTelemetry(parsed);
      if (!validated.bundle) {
        setTelemetryError(validated.errors.slice(0, 3).join(" "));
      } else {
        setTelemetryBundle(validated.bundle);
        setTelemetryStage(0);
        setTelemetryError("");
        setTelemetryFile(file.name);
      }
    } catch {
      setTelemetryError("File rejected: invalid JSON.");
    }
    event.target.value = "";
  }

  return (
    <main>
      <header className="site-header">
        <a className="identity" href="#top"><span>SC</span><div><strong>AI SOC Copilot</strong><small>Security engineering case study</small></div></a>
        <nav aria-label="Project navigation">
          <a href="#explainer">Explainer</a><a href="#telemetry">Telemetry lab</a><a href="#demo">Guided demo</a><a href="#architecture">Architecture</a><a href="#evaluation">Evidence</a><a href="#documentation">Documentation</a>
        </nav>
        <a className="header-cta" href="#explainer">Watch process</a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">AI SECURITY ENGINEERING · SYNTHETIC DEMONSTRATION</div>
          <h1>I built an AI SOC copilot that explains the evidence—<em>without owning the decision.</em></h1>
          <p>A security-first cloud triage system combining deterministic policy, evidence provenance, MITRE ATT&amp;CK mapping, governed AI synthesis and human approval.</p>
          <div className="hero-actions"><a className="button primary" href="#explainer">Watch how it works</a><a className="button" href="#telemetry">Analyze telemetry</a></div>
          <div className="scope-note"><span></span><p>Public-safe demo. Uploaded JSON stays in browser memory. No credentials, external model calls, storage or AWS execution.</p></div>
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

      <section className="video-section" id="explainer">
        <div className="section video-inner">
          <div className="section-heading"><div><span>01 · VISUAL EXPLAINER</span><h2>See the complete copilot process in two minutes</h2></div><p>A captioned, chapter-based walkthrough of how telemetry becomes a governed recommendation. Optional browser narration is off by default.</p></div>
          <div className="explainer-shell">
            <nav className="explainer-chapters" aria-label="Explainer chapters"><div><span>CHAPTERS</span><small>{formatVideoTime(explainerDuration)} total</small></div>{explainerChapters.map((chapter, index) => <button key={chapter.short} className={explainerChapterIndex === index ? "active" : ""} onClick={() => openExplainerChapter(index)}><span>{String(index + 1).padStart(2, "0")}</span><div><strong>{chapter.short}</strong><small>{chapter.title}</small></div><b>{chapter.duration}s</b></button>)}</nav>

            <div className="explainer-player">
              <div className="player-screen" aria-live="polite">
                <div className="player-top"><div><span className={explainerPlaying ? "recording" : ""}></span>AI SOC COPILOT · PROCESS EXPLAINER</div><div>{String(explainerChapterIndex + 1).padStart(2, "0")} / {String(explainerChapters.length).padStart(2, "0")} · {formatVideoTime(explainerPlayhead)}</div></div>
                <div className={`explainer-scene ${explainerPlaying ? "playing" : ""}`} key={explainerChapter.short}>
                  <div className="scene-heading"><span>{explainerChapter.kicker}</span><h3>{explainerChapter.title}</h3></div>
                  <div className="scene-flow">
                    <div className="scene-card input"><span>INPUT</span><strong>{explainerChapter.input}</strong></div>
                    <div className="scene-connector"><i></i><b>→</b></div>
                    <div className="scene-engine"><span>CONTROLLED PROCESS</span><strong>{explainerChapter.process}</strong><div className="engine-pulse"><i></i><i></i><i></i></div></div>
                    <div className="scene-connector"><i></i><b>→</b></div>
                    <div className="scene-card output"><span>OUTPUT</span><strong>{explainerChapter.output}</strong></div>
                  </div>
                  <div className="scene-nodes">{explainerChapter.nodes.map((node, index) => <div key={node}><span>{index + 1}</span>{node}</div>)}</div>
                  <div className="scene-control"><span>SECURITY CONTROL</span><strong>{explainerChapter.control}</strong></div>
                </div>
                <div className="chapter-progress"><i style={{ width: `${chapterProgress}%` }}></i></div>
                <div className="closed-captions"><span>CC</span><p>{explainerChapter.narration}</p></div>
              </div>

              <div className="player-controls">
                <button className="play-control" onClick={toggleExplainer} aria-label={explainerPlaying ? "Pause explainer" : "Play explainer"}>{explainerPlaying ? "Ⅱ" : "▶"}</button>
                <button onClick={() => openExplainerChapter(Math.max(0, explainerChapterIndex - 1))} disabled={explainerChapterIndex === 0} aria-label="Previous chapter">←</button>
                <button onClick={() => openExplainerChapter(Math.min(explainerChapters.length - 1, explainerChapterIndex + 1))} disabled={explainerChapterIndex === explainerChapters.length - 1} aria-label="Next chapter">→</button>
                <span>{formatVideoTime(explainerPlayhead)}</span>
                <input type="range" min="0" max={explainerDuration} step="0.25" value={explainerPlayhead} onChange={(event) => { setExplainerPlaying(false); setExplainerPlayhead(Number(event.target.value)); }} aria-label="Explainer timeline" />
                <span>{formatVideoTime(explainerDuration)}</span>
                <button className={voiceEnabled ? "voice active" : "voice"} aria-pressed={voiceEnabled} onClick={() => setVoiceEnabled((enabled) => !enabled)}>{voiceEnabled ? "Voice on" : "Voice off"}</button>
                <button onClick={() => { setExplainerPlaying(false); setExplainerPlayhead(0); }} aria-label="Restart explainer">↻</button>
              </div>
              <details className="explainer-transcript"><summary>Read the complete transcript</summary><ol>{explainerChapters.map((chapter) => <li key={chapter.short}><strong>{chapter.short} — {chapter.title}</strong><p>{chapter.narration}</p></li>)}</ol></details>
            </div>
          </div>
        </div>
      </section>

      <section className="telemetry-section" id="telemetry">
        <div className="section telemetry-inner">
          <div className="section-heading light"><div><span>02 · LOCAL TELEMETRY LAB</span><h2>Load realistic cloud evidence. Watch the pipeline reason.</h2></div><p>Choose a built-in incident or upload the documented JSON format. Validation, correlation, scoring and visualization run entirely in this browser.</p></div>

          <div className="telemetry-safety"><div><span></span><strong>Browser-local processing</strong><p>The file is read into temporary memory and is never uploaded, stored or sent to a model.</p></div><a href="/samples/cloud-identity-compromise.json" download>Download example JSON ↓</a></div>

          <div className="telemetry-controls">
            <div className="sample-picker"><span>REALISTIC SYNTHETIC CASES</span>{sampleBundles.map((bundle, index) => <button key={bundle.caseId} className={bundle.caseId === telemetryBundle.caseId ? "active" : ""} onClick={() => loadTelemetrySample(bundle)}><b>{String(index + 1).padStart(2, "0")}</b><div><strong>{bundle.title}</strong><small>{bundle.events.length} telemetry records</small></div></button>)}</div>
            <div className="upload-card"><span>USE YOUR OWN EXAMPLE</span><h3>Upload telemetry JSON</h3><p>Schema 1.0 · JSON only · maximum 1 MB and 100 events. Use sanitized or synthetic data—never secrets or unapproved production identifiers.</p><label><input type="file" accept="application/json,.json" onChange={uploadTelemetry} /><b>Choose JSON file</b></label><small>Active source: {telemetryFile}</small>{telemetryError ? <div className="upload-error" role="alert">{telemetryError}</div> : null}</div>
          </div>

          <div className="telemetry-case-heading"><div><span>{telemetryBundle.caseId} · REAL-WORLD-STYLE SYNTHETIC DATA</span><h3>{telemetryBundle.title}</h3><p>{telemetryBundle.description}</p></div><div className={`telemetry-score ${telemetryAnalysis.score >= 75 ? "critical" : telemetryAnalysis.score >= 35 ? "warning" : "calm"}`}><small>DETERMINISTIC RISK</small><strong>{telemetryAnalysis.score}</strong><b>{telemetryAnalysis.label}</b><span>{telemetryAnalysis.confidence}% evidence confidence</span></div></div>

          <div className="telemetry-dashboard">
            <article className="event-stream">
              <div className="lab-panel-heading"><div><span>LIVE EVENT TIMELINE</span><h3>{telemetryEvents.length} correlated records</h3></div><small>UTC · ordered by event time</small></div>
              <div className="source-chart" aria-label="Telemetry source distribution">{telemetryAnalysis.sourceCounts.map((item) => <div key={item.source}><span>{item.source}</span><i><b style={{ width: `${item.count / maxSourceCount * 100}%` }}></b></i><strong>{item.count}</strong></div>)}</div>
              <div className="event-timeline">{telemetryEvents.map((event, index) => <div className="timeline-event" key={event.id}><div className="event-time"><span>{new Date(event.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "UTC" })}</span><i></i></div><div><span className={`source-badge ${event.source.replaceAll(" ", "-").toLowerCase()}`}>{event.source}</span><strong>{event.eventName}</strong><p>{event.summary}</p><small>{event.id}{event.remoteIp ? ` · ${event.remoteIp}` : ""}{event.principal ? ` · ${event.principal}` : ""}</small></div><b className="event-order">{index + 1}</b></div>)}</div>
              <details className="raw-json"><summary>Inspect normalized JSON</summary><pre>{JSON.stringify(telemetryBundle, null, 2)}</pre></details>
            </article>

            <article className="pipeline-visualizer">
              <div className="lab-panel-heading"><div><span>PROCESSING PIPELINE</span><h3>Click each stage to inspect its output</h3></div><small>Same governed logic · local reference engine</small></div>
              <div className="lab-stage-track">{telemetryAnalysis.stages.map((item, index) => <button key={item.short} className={telemetryStage === index ? "active" : ""} onClick={() => setTelemetryStage(index)}><span>{index + 1}</span><small>{item.short}</small></button>)}</div>
              <div className="lab-stage-output"><div><span>STAGE {telemetryStage + 1} OF 8</span><b>{telemetryAnalysis.stages[telemetryStage].short}</b></div><h3>{telemetryAnalysis.stages[telemetryStage].result}</h3><p><strong>Control:</strong> {telemetryAnalysis.stages[telemetryStage].control}</p></div>

              <div className="analysis-grid">
                <div className="factor-visual"><span>RISK FACTORS</span>{telemetryAnalysis.factors.map((factor) => <div key={factor.name}><div><strong>{factor.name}</strong><b className={factor.points < 0 ? "negative" : ""}>{factor.points > 0 ? "+" : ""}{factor.points}</b></div><i><span className={factor.points < 0 ? "negative" : ""} style={{ width: `${Math.min(100, Math.abs(factor.points) * 3.3)}%` }}></span></i><p>{factor.reason}</p></div>)}</div>
                <div className="mapping-visual"><span>ATT&amp;CK HYPOTHESES</span>{telemetryAnalysis.mappings.length ? telemetryAnalysis.mappings.map((mapping) => <div key={mapping.id}><b>{mapping.id}</b><strong>{mapping.name}</strong><small>Cites {mapping.evidenceIds.join(", ")}</small></div>) : <p>No supported mapping has enough evidence.</p>}</div>
              </div>
              <div className="lab-decision"><span>COPILOT OUTPUT</span><strong>{telemetryAnalysis.summary}</strong><p>{telemetryAnalysis.proposal}</p><small>Final decision: human analyst required · execution allowed: false</small></div>
            </article>
          </div>
        </div>
      </section>

      <section className="section demo-section" id="demo">
        <div className="section-heading"><div><span>03 · GUIDED DEMONSTRATION</span><h2>Follow one alert from signal to decision</h2></div><p>Select a scenario, then inspect what each stage receives, decides, produces and protects.</p></div>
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
          <div className="section-heading light"><div><span>04 · SECURITY ARCHITECTURE</span><h2>AI can explain. It cannot authorize.</h2></div><p>The most important feature is not the model—it is the separation of evidence, policy, explanation, approval and execution.</p></div>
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
        <div className="section-heading"><div><span>05 · HOW I BUILT IT</span><h2>Controls first. Integrations second.</h2></div><p>Each milestone created evidence before increasing autonomy or connecting external systems.</p></div>
        <div className="milestone-list">{milestones.map((item) => <article key={item.number}><span>{item.number}</span><div><h3>{item.name}</h3><p>{item.decision}</p></div><small>{item.proof}</small></article>)}</div>
        <div className="rollout-path"><div><span>1</span><strong>Practice</strong><p>Synthetic telemetry, no credentials, regression tests and proposal-only actions.</p></div><i>→</i><div><span>2</span><strong>Pilot</strong><p>One detector, one account, temporary read-only access and recommendation-only use.</p></div><i>→</i><div><span>3</span><strong>Production</strong><p>Enterprise identity, representative calibration, monitoring, audit and rollback drills.</p></div></div>
      </section>

      <section className="evaluation-section" id="evaluation">
        <div className="section evaluation-inner">
          <div className="section-heading"><div><span>06 · MEASURED EVIDENCE</span><h2>I kept the failure visible.</h2></div><p>Synthetic results are regression evidence—not a production-performance claim.</p></div>
          <div className="evaluation-grid"><div className="metric-table"><div><span>Label accuracy</span><strong>96.0%</strong></div><div><span>High-risk precision</span><strong>100.0%</strong></div><div><span>High-risk recall</span><strong>87.5%</strong></div><div><span>Proposal precision / recall</span><strong>100 / 100%</strong></div><div><span>Unsafe proposals</span><strong>0</strong></div></div><article className="known-miss"><span>KNOWN MISS · EVAL-25</span><h3>Weak-evidence credential compromise</h3><p>The scenario is truly high-risk, but limited initial telemetry produces a score of 37 and a suspicious label.</p><div><strong>Why keep it?</strong><span>It demonstrates honest evaluation and motivates better evidence collection, calibration and human escalation rules.</span></div></article></div>
        </div>
      </section>

      <section className="section documentation-section" id="documentation">
        <div className="section-heading"><div><span>07 · PROJECT DOCUMENTATION</span><h2>Design decisions and operating boundaries</h2></div><p>The core rationale behind the system, its safety properties and the path from controlled lab to authorized deployment.</p></div>
        <div className="documentation-grid"><article className="project-overview"><span>SYSTEM DESIGN SUMMARY</span><p>This project turns a cloud alert into an evidence-backed recommendation. Synthetic data made it possible to design and test controls before introducing credentials. Validation and correlation preserve evidence provenance, while deterministic policy owns scoring, ATT&amp;CK mapping and action qualification. The optional LLM only synthesizes the fixed decision and is constrained by structured output plus application validation. Any failure falls back locally. Containment remains proposal-only unless a separate executor receives recent human approval and independently validates scope and rollback.</p></article><div className="decision-bank">{designDecisions.map((item, index) => <details key={item.title} open={index === 0}><summary><span>{String(index + 1).padStart(2, "0")}</span>{item.title}</summary><p>{item.detail}</p></details>)}</div></div>
        <div className="truth-band"><div><span>WHAT IS COMPLETE</span><p>Architecture, application, offline adapters, safety controls, evaluation and automated tests.</p></div><div><span>WHAT IS NOT CLAIMED</span><p>No live AWS write, model call or production-telemetry validation was performed.</p></div><div><span>NEXT COMPANY STEP</span><p>Authorized, read-only pilot with one detector and analyst-adjudicated measurement.</p></div></div>
      </section>

      <footer className="site-footer"><div><span className="brand-box">SC</span><p><strong>AI SOC Copilot</strong><small>Security-first cloud triage engineering project</small></p></div><p>Synthetic public demonstration · Human review required · No autonomous execution</p><a href="#top">Back to top ↑</a></footer>
    </main>
  );
}

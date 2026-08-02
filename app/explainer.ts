export type ExplainerChapter = {
  short: string;
  title: string;
  duration: number;
  kicker: string;
  narration: string;
  input: string;
  process: string;
  output: string;
  control: string;
  nodes: string[];
};

export const explainerChapters: ExplainerChapter[] = [
  {
    short: "Overview",
    title: "The governed decision loop",
    duration: 14,
    kicker: "SYSTEM OVERVIEW",
    narration: "The copilot converts cloud telemetry into an evidence-backed recommendation. Deterministic policy owns the decision, AI explains the evidence, and a human retains authority.",
    input: "Cloud alerts and telemetry",
    process: "Evidence → policy → explanation",
    output: "Human-reviewed recommendation",
    control: "AI never receives authorization or an executor identity.",
    nodes: ["GuardDuty", "CloudTrail", "VPC flows", "Threat intel"],
  },
  {
    short: "Ingest",
    title: "Normalize the alert",
    duration: 14,
    kicker: "STAGE 1 · INGEST",
    narration: "A GuardDuty-style alert enters through a normalized contract. Source, time, account, resource, severity and remote IP become one stable internal record.",
    input: "Untrusted alert payload",
    process: "Parse and normalize fields",
    output: "Finding record with stable ID",
    control: "JSON and size limits apply before any downstream processing.",
    nodes: ["Source", "Time", "Identity", "Resource", "Remote IP"],
  },
  {
    short: "Validate",
    title: "Reject malformed evidence",
    duration: 14,
    kicker: "STAGE 2 · VALIDATE",
    narration: "The validation boundary checks required fields, timestamps, supported values and numeric limits. Invalid data fails closed before scoring or AI.",
    input: "Normalized external data",
    process: "Schema, type and range checks",
    output: "Typed internal evidence",
    control: "Missing or impossible values are rejected, not guessed.",
    nodes: ["Required fields", "ISO timestamps", "Enums", "Bounds"],
  },
  {
    short: "Enrich",
    title: "Correlate independent sources",
    duration: 15,
    kicker: "STAGE 3 · ENRICH",
    narration: "CloudTrail, VPC flows and threat intelligence are correlated by time, IP, identity and resource. Every fact keeps its original evidence ID.",
    input: "Finding plus read-only telemetry",
    process: "Correlate, deduplicate and preserve provenance",
    output: "Evidence bundle",
    control: "Telemetry text remains untrusted data and cannot become an instruction.",
    nodes: ["ConsoleLogin", "CreateAccessKey", "HTTPS flow", "IP verdict"],
  },
  {
    short: "Score",
    title: "Apply deterministic risk policy",
    duration: 15,
    kicker: "STAGE 4 · SCORE",
    narration: "Named factors add or subtract points for severity, reputation, identity changes, network behavior and corroboration. The result is repeatable and testable.",
    input: "Provenance-preserving evidence",
    process: "Apply named weights and thresholds",
    output: "Score, label, confidence and factors",
    control: "The language model cannot change the authoritative result.",
    nodes: ["Severity +21", "Reputation +25", "Identity +20", "Corroboration +5"],
  },
  {
    short: "Map",
    title: "Form ATT&CK hypotheses",
    duration: 14,
    kicker: "STAGE 5 · MAP",
    narration: "Observed behavior maps to reviewed MITRE ATT&CK techniques. Each hypothesis must cite evidence from the current case and never claims attacker intent.",
    input: "Observed cloud behavior",
    process: "Match reviewed evidence rules",
    output: "Evidence-cited technique hypotheses",
    control: "Mappings organize investigation; they are not proof of intent.",
    nodes: ["T1078", "T1098", "T1098.003"],
  },
  {
    short: "Explain",
    title: "Use AI for bounded synthesis",
    duration: 15,
    kicker: "STAGE 6 · EXPLAIN",
    narration: "The optional model receives the fixed decision and allowlisted evidence. Structured output and application validation reject changed scores, invented citations or unsafe instructions.",
    input: "Fixed score plus allowlisted evidence",
    process: "Synthesize assessment, unknowns and next steps",
    output: "Grounded triage explanation",
    control: "Any refusal, parse error or grounding failure falls back locally.",
    nodes: ["Fixed facts", "Structured schema", "Citation allowlist", "Fallback"],
  },
  {
    short: "Propose",
    title: "Create a bounded action proposal",
    duration: 14,
    kicker: "STAGE 7 · PROPOSE",
    narration: "Only deterministic policy can create a narrow temporary WAF proposal. The proposal includes scope, expiry and rollback, but execution stays disabled.",
    input: "Policy-qualified high-risk decision",
    process: "Check evidence, scope, TTL and rollback",
    output: "Proposal for analyst review",
    control: "The model has no AWS write identity and cannot approve its own recommendation.",
    nodes: ["Target allowlist", "Temporary TTL", "Rollback state", "Execution false"],
  },
  {
    short: "Decide",
    title: "Keep the human accountable",
    duration: 15,
    kicker: "STAGE 8 · DECIDE",
    narration: "The analyst reviews evidence, unknowns and scope, then records a decision and rationale. Any future executor remains a separate identity with independent validation.",
    input: "Evidence, recommendation and proposal",
    process: "Approve, reject or investigate",
    output: "Auditable human decision",
    control: "Approval is necessary but never sufficient for execution.",
    nodes: ["Analyst identity", "Rationale", "Approval age", "Independent executor"],
  },
];

export const explainerStarts = explainerChapters.reduce<number[]>((starts, chapter, index) => {
  starts.push(index === 0 ? 0 : starts[index - 1] + explainerChapters[index - 1].duration);
  return starts;
}, []);

export const explainerDuration = explainerChapters.reduce((total, chapter) => total + chapter.duration, 0);

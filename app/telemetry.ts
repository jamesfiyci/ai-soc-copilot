export type TelemetrySource = "GuardDuty" | "CloudTrail" | "VPC Flow Logs" | "Threat Intel";

export type TelemetryEvent = {
  id: string;
  timestamp: string;
  source: TelemetrySource;
  eventName: string;
  summary: string;
  remoteIp?: string;
  principal?: string;
  resource?: string;
  severity?: number;
  action?: "ACCEPT" | "REJECT";
  destinationPort?: number;
  verdict?: "malicious" | "suspicious" | "known_benign" | "unknown";
  confidence?: number;
};

export type TelemetryBundle = {
  schemaVersion: "1.0";
  caseId: string;
  title: string;
  description: string;
  events: TelemetryEvent[];
};

export type AnalysisFactor = { name: string; points: number; reason: string };

export type TelemetryAnalysis = {
  score: number;
  label: "HIGH RISK" | "SUSPICIOUS" | "LIKELY BENIGN";
  confidence: number;
  factors: AnalysisFactor[];
  mappings: Array<{ id: string; name: string; evidenceIds: string[] }>;
  sourceCounts: Array<{ source: TelemetrySource; count: number }>;
  stages: Array<{ short: string; result: string; control: string }>;
  proposal: string;
  summary: string;
};

const sourceOrder: TelemetrySource[] = ["GuardDuty", "CloudTrail", "VPC Flow Logs", "Threat Intel"];
const identityEvents = new Set(["CreateAccessKey", "AttachUserPolicy", "PutUserPolicy", "CreateLoginProfile"]);

export function validateTelemetry(value: unknown): { bundle?: TelemetryBundle; errors: string[] } {
  const errors: string[] = [];
  if (!value || typeof value !== "object" || Array.isArray(value)) return { errors: ["The root value must be a JSON object."] };
  const item = value as Partial<TelemetryBundle>;
  if (item.schemaVersion !== "1.0") errors.push('schemaVersion must be "1.0".');
  if (typeof item.caseId !== "string" || !item.caseId.trim()) errors.push("caseId is required.");
  if (typeof item.title !== "string" || !item.title.trim()) errors.push("title is required.");
  if (typeof item.description !== "string" || !item.description.trim()) errors.push("description is required.");
  if (!Array.isArray(item.events) || item.events.length === 0) errors.push("events must contain at least one telemetry record.");
  if (Array.isArray(item.events) && item.events.length > 100) errors.push("A public demo bundle may contain at most 100 events.");

  const ids = new Set<string>();
  for (const [index, event] of (Array.isArray(item.events) ? item.events : []).entries()) {
    if (!event || typeof event !== "object") { errors.push(`events[${index}] must be an object.`); continue; }
    const record = event as Partial<TelemetryEvent>;
    if (typeof record.id !== "string" || !record.id.trim()) errors.push(`events[${index}].id is required.`);
    else if (ids.has(record.id)) errors.push(`Duplicate event id: ${record.id}.`);
    else ids.add(record.id);
    if (!sourceOrder.includes(record.source as TelemetrySource)) errors.push(`events[${index}].source is unsupported.`);
    if (typeof record.eventName !== "string" || !record.eventName.trim()) errors.push(`events[${index}].eventName is required.`);
    if (typeof record.summary !== "string" || !record.summary.trim()) errors.push(`events[${index}].summary is required.`);
    if (typeof record.timestamp !== "string" || Number.isNaN(Date.parse(record.timestamp))) errors.push(`events[${index}].timestamp must be ISO 8601.`);
    if (record.severity !== undefined && (typeof record.severity !== "number" || record.severity < 0 || record.severity > 10)) errors.push(`events[${index}].severity must be 0–10.`);
    if (record.confidence !== undefined && (typeof record.confidence !== "number" || record.confidence < 0 || record.confidence > 1)) errors.push(`events[${index}].confidence must be 0–1.`);
  }
  return errors.length ? { errors } : { bundle: item as TelemetryBundle, errors };
}

export function analyzeTelemetry(bundle: TelemetryBundle): TelemetryAnalysis {
  const events = [...bundle.events].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const factors: AnalysisFactor[] = [];
  const guardDutySeverity = Math.max(0, ...events.filter((event) => event.source === "GuardDuty").map((event) => event.severity ?? 0));
  if (guardDutySeverity) factors.push({ name: "Detector severity", points: Math.round(guardDutySeverity * 2.5), reason: `Highest GuardDuty-style severity is ${guardDutySeverity.toFixed(1)}.` });

  const maliciousIntel = events.find((event) => event.source === "Threat Intel" && event.verdict === "malicious" && (event.confidence ?? 0) >= 0.8);
  const suspiciousIntel = events.find((event) => event.source === "Threat Intel" && event.verdict === "suspicious");
  const benignIntel = events.find((event) => event.source === "Threat Intel" && event.verdict === "known_benign");
  if (maliciousIntel) factors.push({ name: "Fresh malicious reputation", points: 25, reason: `Threat intelligence confidence is ${Math.round((maliciousIntel.confidence ?? 0) * 100)}%.` });
  else if (suspiciousIntel) factors.push({ name: "Suspicious reputation", points: 12, reason: "The remote address has a suspicious but non-conclusive verdict." });
  else if (benignIntel) factors.push({ name: "Known administrative source", points: -8, reason: "The source matches an approved synthetic corporate range." });

  const identityMatches = events.filter((event) => identityEvents.has(event.eventName));
  if (identityMatches.length) factors.push({ name: "Identity change", points: Math.min(28, 12 + (identityMatches.length - 1) * 8), reason: `${identityMatches.length} credential or privilege-changing API event${identityMatches.length === 1 ? "" : "s"} observed.` });
  const successfulLogin = events.some((event) => event.eventName === "ConsoleLogin" && /success/i.test(event.summary));
  if (successfulLogin) factors.push({ name: "Successful remote login", points: 5, reason: "A successful console login precedes subsequent activity." });

  const acceptedWeb = events.some((event) => event.source === "VPC Flow Logs" && event.action === "ACCEPT" && [80, 443].includes(event.destinationPort ?? 0));
  const rejectedAdmin = events.filter((event) => event.source === "VPC Flow Logs" && event.action === "REJECT" && [22, 3389, 445].includes(event.destinationPort ?? 0));
  if (acceptedWeb) factors.push({ name: "Accepted web traffic", points: 5, reason: "A correlated connection reached a web-facing service." });
  if (rejectedAdmin.length >= 3) factors.push({ name: "Administrative-port probing", points: 10, reason: `${rejectedAdmin.length} rejected administrative-port flows were correlated.` });

  const sourceCount = new Set(events.map((event) => event.source)).size;
  if (sourceCount >= 3) factors.push({ name: "Cross-source corroboration", points: 5, reason: `${sourceCount} independent telemetry sources support the case.` });
  const criticalPolicy = events.some((event) => /AdministratorAccess/i.test(`${event.summary} ${event.resource ?? ""}`));
  if (criticalPolicy) factors.push({ name: "Critical privilege", points: 10, reason: "Administrator-level access appears in the observed change." });

  const score = Math.max(0, Math.min(100, factors.reduce((total, factor) => total + factor.points, 0)));
  const label = score >= 75 ? "HIGH RISK" : score >= 35 ? "SUSPICIOUS" : "LIKELY BENIGN";
  const confidence = Math.min(96, 45 + sourceCount * 11 + Math.min(18, events.length * 2));
  const mappings: TelemetryAnalysis["mappings"] = [];
  const addMapping = (id: string, name: string, matches: TelemetryEvent[]) => { if (matches.length) mappings.push({ id, name, evidenceIds: matches.map((event) => event.id) }); };
  addMapping("T1078", "Valid Accounts", events.filter((event) => event.eventName === "ConsoleLogin"));
  addMapping("T1098", "Account Manipulation", events.filter((event) => ["CreateAccessKey", "CreateLoginProfile"].includes(event.eventName)));
  addMapping("T1098.003", "Additional Cloud Roles", events.filter((event) => ["AttachUserPolicy", "PutUserPolicy"].includes(event.eventName)));
  addMapping("T1046", "Network Service Discovery", rejectedAdmin);
  addMapping("T1619", "Cloud Storage Object Discovery", events.filter((event) => event.eventName === "ListBuckets"));

  const proposal = score >= 75 && Boolean(maliciousIntel) && acceptedWeb
    ? "Generate a temporary WAF IP-set proposal for analyst review; execution remains disabled."
    : "No containment proposal qualifies under the deterministic policy.";
  const sourceCounts = sourceOrder.map((source) => ({ source, count: events.filter((event) => event.source === source).length }));
  const summary = `${label}: ${events.length} events from ${sourceCount} sources produced a deterministic score of ${score}. ${mappings.length ? `${mappings.length} ATT&CK hypotheses are supported by cited events.` : "No ATT&CK hypothesis has sufficient support."}`;
  const stages = [
    { short: "Ingest", result: `${events.length} records normalized into one case.`, control: "JSON only · 1 MB limit · browser memory" },
    { short: "Validate", result: `Schema 1.0 accepted; ${new Set(events.map((event) => event.id)).size} unique IDs.`, control: "Required fields · timestamps · enums · bounds" },
    { short: "Enrich", result: `${sourceCount} sources correlated by time, IP, identity and resource.`, control: "Provenance retained · no instructions from telemetry" },
    { short: "Score", result: `${factors.length} named factors produced ${score}/100 (${label}).`, control: "Deterministic weights · LLM cannot modify" },
    { short: "Map", result: `${mappings.length} supported ATT&CK hypotheses with evidence citations.`, control: "Hypotheses only · current evidence IDs required" },
    { short: "Explain", result: summary, control: "Local deterministic explanation in this public demo" },
    { short: "Propose", result: proposal, control: "Policy-qualified proposal only · no AWS identity" },
    { short: "Decide", result: "Human analyst reviews evidence, unknowns and scope.", control: "Approval and execution remain separate" },
  ];
  return { score, label, confidence, factors, mappings, sourceCounts, stages, proposal, summary };
}

export const sampleBundles: TelemetryBundle[] = [
  {
    schemaVersion: "1.0", caseId: "REALISTIC-SYNTH-001", title: "Cloud identity compromise", description: "Successful console access from a high-confidence malicious IP is followed by credential creation and administrator policy attachment.",
    events: [
      { id: "gd-001", timestamp: "2026-07-18T14:05:00Z", source: "GuardDuty", eventName: "UnauthorizedAccess:IAMUser/ConsoleLogin", summary: "GuardDuty-style finding for unusual IAM console access", remoteIp: "203.0.113.50", principal: "finance-automation", severity: 8.2 },
      { id: "ct-001", timestamp: "2026-07-18T13:58:11Z", source: "CloudTrail", eventName: "ConsoleLogin", summary: "ConsoleLogin result Success", remoteIp: "203.0.113.50", principal: "finance-automation" },
      { id: "ct-002", timestamp: "2026-07-18T14:03:49Z", source: "CloudTrail", eventName: "CreateAccessKey", summary: "New access key created for finance-automation", remoteIp: "203.0.113.50", principal: "finance-automation", resource: "IAM user finance-automation" },
      { id: "ct-003", timestamp: "2026-07-18T14:04:32Z", source: "CloudTrail", eventName: "AttachUserPolicy", summary: "AdministratorAccess attached to finance-automation", remoteIp: "203.0.113.50", principal: "finance-automation", resource: "AdministratorAccess" },
      { id: "vpc-001", timestamp: "2026-07-18T14:04:51Z", source: "VPC Flow Logs", eventName: "NetworkFlow", summary: "Accepted HTTPS flow to public application load balancer", remoteIp: "203.0.113.50", resource: "alb/public-app", action: "ACCEPT", destinationPort: 443 },
      { id: "ti-001", timestamp: "2026-07-18T14:04:58Z", source: "Threat Intel", eventName: "IpReputation", summary: "Synthetic high-confidence malicious infrastructure verdict", remoteIp: "203.0.113.50", verdict: "malicious", confidence: 0.96 },
    ],
  },
  {
    schemaVersion: "1.0", caseId: "REALISTIC-SYNTH-002", title: "External reconnaissance", description: "A suspicious source enumerates cloud resources while probing exposed administrative ports, but no successful access is established.",
    events: [
      { id: "gd-r1", timestamp: "2026-07-19T09:10:00Z", source: "GuardDuty", eventName: "Recon:EC2/PortProbe", summary: "GuardDuty-style reconnaissance finding", remoteIp: "198.51.100.77", severity: 5.4 },
      { id: "ct-r1", timestamp: "2026-07-19T09:07:20Z", source: "CloudTrail", eventName: "DescribeInstances", summary: "Read-only instance enumeration by temporary support role", remoteIp: "198.51.100.77", principal: "support-temp" },
      { id: "vpc-r1", timestamp: "2026-07-19T09:08:01Z", source: "VPC Flow Logs", eventName: "NetworkFlow", summary: "Rejected SSH probe", remoteIp: "198.51.100.77", action: "REJECT", destinationPort: 22 },
      { id: "vpc-r2", timestamp: "2026-07-19T09:08:05Z", source: "VPC Flow Logs", eventName: "NetworkFlow", summary: "Rejected RDP probe", remoteIp: "198.51.100.77", action: "REJECT", destinationPort: 3389 },
      { id: "vpc-r3", timestamp: "2026-07-19T09:08:09Z", source: "VPC Flow Logs", eventName: "NetworkFlow", summary: "Rejected SMB probe", remoteIp: "198.51.100.77", action: "REJECT", destinationPort: 445 },
      { id: "ti-r1", timestamp: "2026-07-19T09:09:12Z", source: "Threat Intel", eventName: "IpReputation", summary: "Synthetic suspicious scanner verdict", remoteIp: "198.51.100.77", verdict: "suspicious", confidence: 0.7 },
    ],
  },
  {
    schemaVersion: "1.0", caseId: "REALISTIC-SYNTH-003", title: "Approved maintenance", description: "A known automation identity performs read-only inventory work from approved corporate egress during a maintenance window.",
    events: [
      { id: "gd-b1", timestamp: "2026-07-20T02:03:00Z", source: "GuardDuty", eventName: "Discovery:IAMUser/AnomalousBehavior", summary: "Low-severity anomalous read-only API activity", remoteIp: "192.0.2.44", severity: 2.8 },
      { id: "ct-b1", timestamp: "2026-07-20T02:01:02Z", source: "CloudTrail", eventName: "DescribeInstances", summary: "Inventory automation listed EC2 instances", remoteIp: "192.0.2.44", principal: "asset-inventory-role" },
      { id: "ct-b2", timestamp: "2026-07-20T02:01:19Z", source: "CloudTrail", eventName: "ListBuckets", summary: "Inventory automation listed bucket names", remoteIp: "192.0.2.44", principal: "asset-inventory-role" },
      { id: "ti-b1", timestamp: "2026-07-20T02:02:00Z", source: "Threat Intel", eventName: "IpReputation", summary: "Synthetic approved corporate egress range", remoteIp: "192.0.2.44", verdict: "known_benign", confidence: 0.99 },
    ],
  },
];

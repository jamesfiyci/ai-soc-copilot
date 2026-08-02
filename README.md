# AI SOC Copilot — Public Project App

A public-safe technical demonstration of the Agentic AI SOC Copilot project.

**Live app:** https://jamesfiyci.github.io/ai-soc-copilot/

The site teaches how a cloud security alert moves through validation, evidence correlation, deterministic scoring, ATT&CK mapping, governed AI explanation, bounded action proposal, and human approval. It includes a two-minute visual explainer, four guided cases, and a browser-local Telemetry Lab with three realistic synthetic bundles.

## Visual explainer

- Nine chapters cover the system overview and all eight pipeline stages.
- Play, pause, restart, chapter navigation, and timeline scrubbing are built in.
- Closed captions are always visible and the complete transcript is expandable.
- Optional browser narration is disabled by default and requires no external service.

The lab accepts a documented JSON format up to 1 MB and 100 records. Files are parsed in temporary browser memory and are never uploaded or stored. The public build has no credentials, external model calls, or AWS execution.

## Telemetry Lab

- Load cloud identity compromise, reconnaissance, or approved-maintenance evidence.
- Upload sanitized or synthetic GuardDuty-, CloudTrail-, VPC Flow Logs-, and threat-intelligence-style records.
- Inspect the live event timeline, source distribution, deterministic risk factors, ATT&CK hypotheses, eight processing stages, and proposal outcome.
- Download `public/samples/cloud-identity-compromise.json` as a working schema example.

## Run locally

```bash
npm install
npm run dev
```

## Publish with GitHub Pages

The repository includes a separate static build for GitHub Pages. Every push to `main` builds and deploys the app through GitHub Actions.

```bash
npm run build:pages
```

## Verify

```bash
npm run lint
npm test
npm audit --omit=dev
```

## Project walkthrough

1. Start with the problem statement and safety scope in the hero.
2. Play the Visual Explainer or select its individual chapters.
3. Load a Telemetry Lab case and inspect its event timeline and processing stages.
4. Run the guided IAM compromise scenario through all eight stages.
5. Show that policy owns the decision and AI cannot authorize, then explain the measured limitations.

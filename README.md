# AI SOC Copilot — Public Portfolio App

An interview-ready, public-safe case study for the Agentic AI SOC Copilot project.

The site teaches how a cloud security alert moves through validation, evidence correlation, deterministic scoring, ATT&CK mapping, governed AI explanation, bounded action proposal, and human approval. Its four interactive scenarios use synthetic telemetry only. The public build has no upload surface, credentials, external model calls, or AWS execution.

## Run locally

```bash
npm install
npm run dev
```

## Verify

```bash
npm run lint
npm test
npm audit --omit=dev
```

## Interview walkthrough

1. Start with the 90-second project claim in the hero.
2. Run the IAM compromise scenario through all eight stages.
3. Show that policy owns the decision and AI cannot authorize.
4. Explain the Practice → Pilot → Production path.
5. Close with the measured evidence, known miss, and honest scope boundary.

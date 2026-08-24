# Browser Gherkin pipelines

This directory contains three executable suites for the generated Java course site:

- `run-uat.sh`: granular daily human/AI acceptance checks.
- `run-demo-en.sh`: timed English product-introduction recording flow.
- `run-demo-yue.sh`: timed Traditional Chinese Cantonese recording flow.

The dependency-free Node runner controls a real Chromium session through its local DevTools endpoint. Chromium is launched with IPv6 disabled and the configured application hostname pinned to a DNS A record for that process. Nothing changes the host network configuration.

## Run

```bash
acceptance/run-uat.sh --dry-run
acceptance/run-demo-en.sh --dry-run
acceptance/run-demo-yue.sh --dry-run
acceptance/run-uat.sh --headless
```

Use `--base-url http://127.0.0.1:8080/` for a locally served build. A real run requires Chromium; dry mode only parses the feature and proves every step has exactly one binding.

Real runs write `checklist.json`, `sonar-test-execution.xml`, `summary.md`, and scenario screenshots under `build/reports/acceptance/<suite>/`. To run a scanner after successful UAT:

```bash
SONAR_TOKEN=... SONAR_SCANNER_BIN=sonar-scanner acceptance/run-uat.sh --headless --sonar
```

## Recording hooks

Set executable command wrappers as needed:

- `DEMO_RECORD_START_COMMAND` starts recording and returns immediately.
- `DEMO_TTS_COMMAND` receives `DEMO_TTS_LANGUAGE`, `DEMO_TTS_TEXT`, and `DEMO_TTS_MIN_SECONDS`.
- `DEMO_RECORD_STOP_COMMAND` stops and finalizes recording.

Narration waits for TTS completion and then waits any remaining minimum duration. Without wrappers, narration is printed and timed while recording is a no-op.

## Feature coverage

| Product area | Daily UAT scenario |
| --- | --- |
| Home, six lessons, commands, docs | Understand the course scope and six-lesson path from the home page |
| Lesson summaries, workbook, notes, reload | Navigate all lesson summaries and open the complete learner material |
| Setup, delivery, assessment, edge cases | Read setup delivery assessment edge-case and facilitator documentation |
| Function index and generated guidance | Move from the generated function index into per-function guidance |
| Internal-link integrity | Detect broken routes across every generated navigation surface |
| Unknown route and Pages fallback recovery | Recover an unknown static route through the Pages home fallback |
| Narrow layout and accessibility | Keep course navigation usable on a narrow viewport |

The demos introduce the same core journey with enough narration time for speech and browser actions. Demo results are recording evidence, not UAT pass evidence.

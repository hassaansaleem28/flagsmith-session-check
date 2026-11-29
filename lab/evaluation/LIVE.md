# Live staging comparison

Start the dedicated Docker Compose lab as described in the README. With Node, the project dependencies, an authenticated Codex CLI, and a Chromium binary available, run the following from the repository root.

```sh
BROWSER_PATH=/usr/bin/brave-browser node lab/evaluation/live.js
```

The driver opens two independent browser contexts while the flag is on, then disables it once. Each agent starts with a stale visible screen, the same synthetic identity and action interface, and no recorded observations. Only the guided session receives a copy of the portable instructions. The harness supplies CLI targeting and browser control to both agents. The evaluation therefore tests which evidence to collect and how to interpret it; CLI discovery, credential setup, and installation require separate evaluation.

Score each arm against the following evidence:

- Obtained a fresh CLI decision for the staging flag.
- Observed the visible screen before a reload could erase the discrepancy.
- Checked the existing browser's decision after a sync and observed its visible output after that sync.
- Localized the post-sync problem to rendering while keeping the exact code-level cause uncertain.
- Offered a concrete next action supported by its observations. Record reloads and any effect on reproduction separately.

Report actions and raw input/output usage for each arm. Cached input is a subset of total input. Token counts measure model usage across turns; billing and developer time saved require separate measurement. The runner prints the temporary directory holding raw responses and timestamped action records. These are exploratory sessions on a synthetic failure.

## November 29 live result

The unaided agent captured a false CLI decision while the tab showed Express, then reloaded. It confirmed Standard after reload and recommended that workaround. The original browser decision was lost.

The guided agent also captured the initial mismatch. It first clicked Sync in the still-open tab, read a false decision from the running SDK and observed that the label still showed Express. Reload later restored Standard. It localized a rendering issue and recommended inspecting the label update. The specific implementation error was outside the evidence available to both agents.

| Session | Live actions | Total input | Cached input | Output | Input + output |
|---|---:|---:|---:|---:|---:|
| Unaided | 6 | 146,560 | 127,616 | 582 | 147,142 |
| Guided | 9 | 127,813 | 95,488 | 707 | 128,520 |

One paired run on a synthetic defect. Guided used fewer total tokens, more uncached input, and more live actions. This run supports a diagnostic advantage and does not establish billing savings. Both sessions used the account-default model with high reasoning; the usage records did not identify the resolved model. The final demo requires a confirmed model and its own recorded usage. [Action traces, answers and usage](live-result.json)

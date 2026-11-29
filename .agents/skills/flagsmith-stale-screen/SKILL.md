---
name: flagsmith-stale-screen
description: Diagnose an already-open app that still displays the previous experience after a Flagsmith boolean flag change. Compare a fresh CLI evaluation, the running SDK, and the visible screen.
---

Pin the flag, SDK endpoint, environment, identity and relevant traits to the running session. Confirm what visible UI represents enabled versus disabled. Preserve the open tab until the first observations are recorded. Reloading destroys the evidence.

Use the installed Flagsmith v2 CLI with the app's environment, endpoint and identity context. For an identified test user, run `flagsmith evaluate FLAG --identity TEST_ID --jq .enabled` with the matching environment and SDK URL configured. For an anonymous session omit the identity. For self-hosted CLI v2.0.0, supply the SDK base host to --sdk-api-url. The CLI appends /api/v1 itself. Confirm stdout parses as a boolean even when the process exits successfully. A missing field, CLI error or different context makes the comparison inconclusive. Keep credentials and real identifiers out of the report. Use transient evaluation and leave targeting rules unchanged.

Record timestamps for three observations: fresh CLI decision, existing SDK instance's decision for the same flag, and the actual visible element. Use the application's existing debug or test interface, or an app log that records the decision returned by that same SDK instance. A successful network response alone cannot establish that the running instance adopted the decision. A second SDK instance cannot reveal what the first instance knew. Inspect whether reading the flag triggers analytics before instrumenting live traffic.

If CLI and SDK disagree, inspect the configured refresh mechanism, last successful fetch and expected interval. In a synthetic staging session, observe a scheduled refresh or invoke the app's normal SDK refresh once. Check whether both SDK and screen converge. This localizes the discrepancy to delivery or refresh; name a specific cause only with supporting evidence.

If the SDK agrees with the CLI while the screen differs, inspect the UI's subscription or captured initial value. Re-run the same transition after a local correction if authorized. When all three agree, report the observation time and whether the symptom was reproduced. When an observation is unavailable, identify the missing evidence.

Finish with the three observed values, the first disagreement, the confirming check and one next action. Never change production flags or persist traits to test a diagnosis.

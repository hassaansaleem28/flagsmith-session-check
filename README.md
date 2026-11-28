# Flagsmith Session Check

A proposed Agent Skill for developers debugging the feature a user sees immediately after signing in. This repository currently contains the research and test plan for Toggle Wars Track 4.

## Problem

A developer enables a feature for members. A signed-in test member still sees the guest screen until they refresh. The developer needs to know what Flagsmith resolves for that identity, what their application rendered, and where those two observations first diverge.

Flagsmith's support tracker describes recurring stale-value and initialization questions. A React developer reported incorrect rendered states around asynchronous identity changes. These reports establish the symptom. A current reproduction will establish which causes this skill can verify. [Support issue](https://github.com/Flagsmith/flagsmith/issues/7205) · [Developer report](https://github.com/Flagsmith/flagsmith-js-client/issues/238)

## First experiment

1. Set up a disposable staging environment with one synthetic member, an anonymous guest and one boolean flag that resolves differently for the two. Pin the tested CLI and SDK versions. Use an explicit environment and SDK endpoint shared by the app and CLI.
2. Establish the two expected values using the documented transient Flagsmith CLI evaluation. Compare the enabled state for a boolean flag. Use only the fields needed for the comparison and omit credentials and identity data from reports. [CLI reference](https://flagsmith.github.io/flagsmith-cli/evaluate/)
3. Run the actual guest → sign-in → refresh flow in a small JS fixture. Plant a deterministic app bug that captures the guest decision once and misses the identity update. Capture the rendered choice and the SDK decision after the identity change settles. This tests an application integration mistake without relying on a historical SDK bug.
4. Have a fresh agent locate the first disagreement, point to the relevant app code, propose a local correction and rerun the same scenario with the correction applied in the fixture. Leave Flagsmith configuration untouched. When evidence is missing, report exactly which observation is needed.
5. Use a healthy fixture and an unexpected targeting configuration as controls. The healthy run should return agreement. The targeting case should identify that the unexpected value is already present at CLI evaluation. A missing browser observation should produce an inconclusive report.

## Maintainer acceptance test

Run the same prompts and fixtures with and without the skill in fresh sessions using the same agent, model, permissions and CLI version. Record correct diagnoses, erroneous changes, CLI calls and actual input, cached and output tokens as reported by the agent. Check the skill works in a second sample repository without editing its instructions. Keep fixture paths, synthetic identities and expected answers out of the portable skill. Use a precise trigger description and move occasional troubleshooting detail into references only when real runs justify it. [Agent Skills specification](https://agentskills.io/specification) · [Authoring guidance](https://agentskills.io/skill-creation/best-practices)

Start with a single flag transition. Expand coverage only after the initial live run demonstrates a useful diagnosis. Use transient CLI evaluation without the persistence option. Run browser reproductions with synthetic accounts in staging because an application's identify flow can itself write data.

## Existing work

Incident Triage already compares affected and healthy users and traces targeting rules. Experiment Doctor diagnoses broken experiments. Our proposed contribution is evidence across the CLI, browser SDK and rendered screen during a session transition. Distinctiveness and demand for this precise workflow still need validation. [Incident Triage](https://github.com/janitestkr-collab/flagsmith-incident-triage) · [Experiment Doctor](https://github.com/Mohammad-Umar7/experiment-doctor)

## Submission plan

Publish the tested skill, install and setup instructions, tested versions and reproducible demo. Record one complete agent run under three minutes, showing the symptom, CLI comparison, diagnosis and verified result. Report the exact agent, model, CLI commands, production safeguards and token count from that run. Complete the general submission fields and Flagsmith feedback. [Organizer's scorecard](https://www.wemakedevs.org/hackathons/flagsmith#judging) · [Rules](https://www.wemakedevs.org/hackathons/flagsmith/rules) · [Resources](https://www.wemakedevs.org/hackathons/flagsmith/resources)

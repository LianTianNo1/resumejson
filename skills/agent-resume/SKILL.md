---
name: agent-resume
description: Guide for using `resumejson` to create a tailored `xxx.resume.json`, then render HTML and PDF from that JSON. Use when a user wants to turn raw background information, an existing resume, or a target job description into a structured resume file and final exported artifacts.
---

# Agent Resume

## Overview

Guide the user from raw career information to a final resume package built with `resumejson`.

The preferred workflow is:

1. collect candidate background
2. collect the target JD
3. tailor truthful resume copy
4. write `xxx.resume.json`
5. run `resumejson generate pdf --input ./path/to/xxx.resume.json ...`
6. deliver the PDF path and optional HTML path

## Workflow

1. Collect candidate background first.
   Ask for basics, experience, projects, education, skills, links, and output preferences.
   If the user already has an existing resume, profile, notes, or portfolio, extract facts from that artifact instead of re-asking everything.
2. Collect the target JD second.
   Ask for the full job description text, or at least the role summary, required skills, domain, and responsibilities.
3. Tailor the resume copy.
   Read `references/intake-and-tailoring.md` when you need intake guidance, JD analysis steps, or rewrite rules.
   Reframe the user's real experience to match the job's priorities without inventing facts.
4. Build the normalized resume JSON.
   The JSON should match the document shape used by `resumejson`: `basics`, `experience`, `projects`, `education`, `skills`, and `customSections`.
   Write a file named like `candidate-name.resume.json`.
5. Render and verify.
   Run `resumejson generate pdf --input ./path/to/candidate-name.resume.json ...`.
   Add `--html-output` when you want a debuggable HTML artifact.
   Follow the Playwright notes in `references/resumy-cli.md` if PDF export fails.
6. Deliver the result.
   Share the JSON path, PDF path, and HTML path when useful.
   Summarize how the resume was tailored to the JD and note any assumptions that still need confirmation.

## Interaction Pattern

- Start with candidate background before asking for the JD if both are missing.
- After background intake, explicitly ask for the target JD.
- Ask only the follow-up questions needed to produce a credible, truthful resume.
- Prefer grouped prompts over long interrogations.
- Preserve truthfulness. Never invent employers, dates, metrics, degrees, tools, or responsibilities.

## Rendering Rules

- Keep the most relevant experience and projects near the top.
- Trim weak or redundant bullets instead of overfilling the page.
- Use JD terminology only when it matches the user's real background.
- Prefer concise, impact-oriented bullets over generic responsibility lists.
- Keep custom sections lean; merge overlapping sections when it improves scanability.
- Prefer generating `compact` density unless the user explicitly asks for more whitespace.

## References

- `references/intake-and-tailoring.md`: use for candidate intake, JD analysis, and resume-copy rewriting.
- `references/resumy-cli.md`: use for JSON shape, CLI commands, theme selection, and PDF troubleshooting.

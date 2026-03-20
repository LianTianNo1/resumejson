# resumejson

English README / [中文文档](./README.zh-CN.md)

`resumejson` is a Bun-first CLI for generating polished resume HTML and PDF files from a normalized JSON document. It is deterministic, scriptable, and designed to work well with both humans and agents.

The recommended workflow is:

- write or generate a `xxx.resume.json` file first
- render that file into HTML for inspection
- print the same HTML to PDF through Playwright

Explicit CLI flags are still supported, but JSON is now the preferred format for real resumes and agent workflows.

## Install

Local development:

```bash
bun install
```

Global installation after publishing to npm:

```bash
bun add -g resumejson
```

Then run:

```bash
resumejson --help
```

## Install The Agent Skill

This repository also ships the `agent-resume` skill.

Install from GitHub:

```bash
bunx skills add https://github.com/LianTianNo1/resumejson --skill agent-resume
```

During local development:

```bash
bunx skills add . --list
bunx skills add . --skill agent-resume
```

## Quick Start

List built-in templates:

```bash
resumejson templates
```

Generate HTML and PDF from a JSON file:

```bash
resumejson generate pdf \
  --input ./assets/sample.resume.json \
  --theme refined \
  --density compact \
  --language en \
  --html-output ./dist/sample.html \
  --output ./dist/sample.pdf
```

If you only want a debuggable HTML artifact before checking PDF output:

```bash
resumejson generate pdf \
  --input ./assets/sample.resume.json \
  --theme refined \
  --html-output ./dist/sample.html \
  --output ./dist/sample.pdf
```

## Resume JSON Shape

`resumejson` expects a normalized resume document with this shape:

```json
{
  "basics": {
    "name": "Jordan Lee",
    "title": "Senior Frontend Engineer",
    "email": "jordan.lee@example.com",
    "phone": "+1 (555) 123-4567",
    "location": "San Francisco, CA",
    "website": "https://jordanlee.dev",
    "summary": "Frontend engineer focused on product quality and performance.",
    "facts": ["Open to remote roles", "7 years frontend experience"],
    "links": [
      { "label": "GitHub", "url": "https://github.com/jordanlee" }
    ]
  },
  "experience": [],
  "projects": [],
  "education": [],
  "skills": [],
  "customSections": []
}
```

See `assets/sample.resume.json` for a complete example.

## Commands

- `resumejson templates`: list built-in templates
- `resumejson generate pdf`: render resume HTML and print it to PDF

## Important Flags

- `--input`: path to a normalized `*.resume.json` file
- `--theme`: `refined`, `professional`, `minimal`, `classic`
- `--density`: `compact` or `airy` (`compact` by default)
- `--language`: section header language such as `en` or `zh`
- `--html-output`: write rendered HTML for debugging
- `--output`: PDF file path
- `--page-size`: `letter` or `a4`
- `--theme-color`: accent color override
- `--font-family`: body font family stack
- `--heading-font-family`: heading font family stack
- `--font-face`: embed local font files

## CLI Flags Mode

Explicit flags are still supported for scripting or small examples:

```bash
resumejson generate pdf \
  --theme refined \
  --name "Jordan Lee" \
  --title "Senior Frontend Engineer" \
  --summary "Frontend engineer focused on product quality and performance." \
  --experience "role=Senior Frontend Engineer;company=Northstar Labs;start=2022;end=Present;location=Remote" \
  --experience-bullet "0|Built a shared component system used across three product teams." \
  --skill-group "Frontend|React, TypeScript, Next.js" \
  --output ./dist/flags-example.pdf
```

For larger or agent-generated resumes, prefer `--input`.

## PDF Export

`resumejson` renders HTML first and then uses Playwright to print that HTML to PDF.

If PDF export cannot launch a browser, install Chromium with:

```bash
bunx playwright install chromium
```

## Agent Workflow

This repository includes the `agent-resume` skill.

The intended workflow for agents is:

1. collect candidate background
2. collect the target job description
3. tailor truthful resume content
4. write `xxx.resume.json`
5. run `resumejson generate pdf --input ./path/to/xxx.resume.json ...`
6. return both PDF and HTML paths when useful

## Publish To npm

```bash
npm login
npm publish
```

## Development

```bash
bun install
bun test
bun run build
```

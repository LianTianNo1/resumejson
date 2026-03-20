# resumejson CLI

Use this reference when you are ready to translate tailored resume content into a `resumejson` workflow.

## Preferred Workflow

`resumejson` now works best when the agent writes a normalized `xxx.resume.json` file first, then renders HTML and PDF from that file.

Preferred pattern:

```bash
resumejson generate pdf \
  --input ./dist/candidate-name.resume.json \
  --theme refined \
  --density compact \
  --language en \
  --html-output ./dist/candidate-name.html \
  --output ./dist/candidate-name.pdf
```

## JSON Document Shape

The input JSON should contain:

- `basics`
- `experience`
- `projects`
- `education`
- `skills`
- `customSections`

Key basics fields:

- `name`
- `title`
- `email`
- `phone`
- `location`
- `website`
- `summary`
- `facts`: short header facts
- `links`: array of `{ label, url }`

## Important Flags

- `--input`: path to the normalized resume JSON file
- `--theme`: `refined`, `professional`, `minimal`, `classic`
- `--output`: PDF output path
- `--html-output`: optional debug HTML path
- `--page-size`: `letter` or `a4`
- `--density`: `compact` or `airy`
- `--theme-color`: accent color override
- `--language`: section header language only
- `--font-family` and `--heading-font-family`: font stacks
- `--font-face`: embed local font files
- `--section-order`: comma-separated keys from `summary,experience,projects,skills,education,custom`

## Theme Guidance

- `refined`: best default for modern polished resumes, especially dense content
- `professional`: print-first single-column layout
- `minimal`: simpler visual treatment
- `classic`: traditional two-column layout

If the user does not specify a preference, start with `refined` and `compact`.

## CLI Flags Mode

Explicit flags are still supported, but they are now the fallback mode rather than the preferred one.

Use flags only when:

- the resume is very small
- the user specifically wants a one-liner command
- you are debugging the parser itself

## Command Construction Notes

- Prefer deterministic file paths such as `./dist/<candidate-name>.resume.json`, `./dist/<candidate-name>.html`, and `./dist/<candidate-name>.pdf`.
- Always emit `--html-output` when debugging layout or pagination issues.
- Use `compact` density by default unless the user requests more whitespace.

## PDF Export Notes

`resumejson` renders HTML first and then uses Playwright to print that HTML to PDF.

- The published package does not bundle Chromium inside the tarball.
- At runtime, `resumy` first tries Playwright Chromium.
- If that fails, `resumy` falls back to a locally installed Google Chrome.
- If both are unavailable, install Chromium with:

```bash
bunx playwright install chromium
```

If local TypeScript execution through Bun behaves differently from the built bundle, prefer testing with the built CLI:

```bash
bun run build
node ./dist/npm/index.js generate pdf --input ./dist/candidate-name.resume.json --output ./dist/candidate-name.pdf
```

## Verification

After rendering:

1. Confirm the command exited successfully.
2. Confirm the JSON file exists.
3. Confirm the PDF exists at the requested path.
4. Confirm the HTML exists if you emitted it for debugging.

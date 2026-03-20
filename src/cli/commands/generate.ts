import type { CAC } from "cac";
import {
  buildPdfRenderRequestFromDocument,
  buildPdfRenderRequest,
  type GeneratePdfOptions,
} from "../build-resume.ts";
import { CliError } from "../errors.ts";
import { renderPdf } from "../../output/pdf.ts";
import { readUtf8File } from "../../io/files.ts";
import { buildEmbeddedFontCss } from "../../render/fonts.ts";
import { parseResumeJson, ResumeValidationError } from "../../schema/resume.ts";
import { getTemplate } from "../../templates/index.ts";

export function registerGenerateCommand(cli: CAC): void {
  cli
    .command("generate <format>", "Generate a resume in one of the supported output formats.")
    .option(
      "--theme <name>",
      "Resume theme (layout + style). Built-in themes: refined, professional, minimal, classic.",
      { default: "refined" },
    )
    .option("-o, --output <file>", "Where to write the generated PDF file.")
    .option("-i, --input <file>", "Read the full resume document from a JSON file.")
    .option("--html-output <file>", "Optional path to also write the rendered HTML.")
    .option("--page-size <size>", "PDF page size: letter or a4.", {
      default: "letter",
    })
    .option(
      "--density <value>",
      "Layout density preset: compact or airy.",
      { default: "compact" },
    )
    .option(
      "--theme-color <value>",
      "Accent color used for links, section headings, chips, and decorative borders.",
    )
    .option(
      "--language <code>",
      "Language for section headers (en, zh, ja, ko, es, fr, de). Content language is independent.",
      { default: "en" },
    )
    .option("--font-family <value>", "Body font family or CSS font-family stack.")
    .option(
      "--heading-font-family <value>",
      "Heading font family or CSS font-family stack.",
    )
    .option(
      "--font-face <spec>",
      'Embedded local font face using semicolon-separated key=value fields. Required keys: family, path. Optional keys: weight, style. Repeatable.',
    )
    .option("--name <value>", "Full name shown in the resume header.")
    .option("--title <value>", "Professional title shown below the name.")
    .option("--email <value>", "Email address.")
    .option("--phone <value>", "Phone number.")
    .option("--location <value>", "Location text, such as city or region.")
    .option("--website <value>", "Primary website or portfolio URL.")
    .option("--summary <value>", "Short summary paragraph.")
    .option("--fact <value>", "Short personal fact shown in the header, such as years of experience or work status. Repeatable.")
    .option("--link <label|url>", "Additional contact link. Repeatable.")
    .option(
      "--experience <spec>",
      'Experience entry using semicolon-separated key=value fields. Required keys: role, company. Optional keys: start, end, location, summary. Repeatable.',
    )
    .option(
      "--experience-bullet <index|text>",
      "Bullet point attached to an experience entry by zero-based index. Repeatable.",
    )
    .option(
      "--experience-tech <index|csv>",
      "Comma-separated tech stack attached to an experience entry by zero-based index. Repeatable.",
    )
    .option(
      "--project <spec>",
      'Project entry using semicolon-separated key=value fields. Required key: name. Optional keys: role, url, summary. Repeatable.',
    )
    .option(
      "--project-bullet <index|text>",
      "Bullet point attached to a project entry by zero-based index. Repeatable.",
    )
    .option(
      "--project-tech <index|csv>",
      "Comma-separated tech stack attached to a project entry by zero-based index. Repeatable.",
    )
    .option(
      "--education <spec>",
      'Education entry using semicolon-separated key=value fields. Required keys: institution, degree. Optional keys: start, end, location. Repeatable.',
    )
    .option(
      "--education-highlight <index|text>",
      "Highlight attached to an education entry by zero-based index. Repeatable.",
    )
    .option(
      "--skill-group <name|csv>",
      "Skill group with a label and comma-separated items. Repeatable.",
    )
    .option(
      "--extra <title|item>",
      "Extra resume item grouped under a custom section title. Repeatable.",
    )
    .option(
      "--section-order <csv>",
      "Comma-separated section order. Valid keys: summary, experience, projects, skills, education, custom. Default: summary,experience,projects,custom,skills,education.",
    )
    .example(
      (bin) =>
        `${bin} generate pdf --name "Jordan Lee" --title "Product Engineer" --theme-color "#0f766e" --font-family '"IBM Plex Sans", "Segoe UI", sans-serif' --experience "role=Senior Product Engineer;company=Northstar Labs;start=2022;end=Present;location=Remote" --experience-bullet "0|Built a design system" --skill-group "Languages|TypeScript, JavaScript, SQL" --output ./dist/resume.pdf`,
      )
    .example(
      (bin) =>
        `${bin} generate pdf --theme refined --name "Jordan Lee" --title "Product Engineer" --fact "6+ years product engineering experience" --experience "role=Senior Product Engineer;company=Northstar Labs" --experience-bullet "0|Built a design system" --skill-group "Languages|TypeScript, JavaScript, SQL" --output ./dist/resume-refined.pdf`,
      )
    .example(
      (bin) =>
        `${bin} generate pdf --input ./assets/sample.resume.json --theme refined --density compact --html-output ./dist/sample.html --output ./dist/sample.pdf --language en`,
      )
    .action(async (format: string, options: GeneratePdfOptions) => {
      await handleGenerate(format, options);
    });
}

export async function handleGenerate(
  format: string,
  options: GeneratePdfOptions,
): Promise<void> {
  const normalizedFormat = format.trim().toLowerCase();

  if (normalizedFormat !== "pdf") {
      throw new CliError(
        `Unsupported format "${format}". PDF is implemented first, so use \`resumejson generate pdf ...\` for now.`,
      );
  }

  const request = options.input
    ? await buildPdfRenderRequestFromInput(options)
    : buildPdfRenderRequest(options);
  const template = getTemplate(request.templateId);

  if (!template) {
      throw new CliError(
      `Unknown theme "${request.templateId}". Built-in themes: refined, professional, minimal, classic.`,
      );
  }

  const fontFaceCss = await buildEmbeddedFontCss(request.typography.fontFaces);
  const renderedHtml = template.render(request.document, {
    density: request.density,
    fontFaceCss,
    bodyFontFamily: request.typography.bodyFontFamily,
    headingFontFamily: request.typography.headingFontFamily,
    accentColor: request.theme.accentColor,
    language: request.language,
    sectionOrder: request.sectionOrder,
  });

  await renderPdf({
    html: renderedHtml,
    htmlOutput: request.htmlOutput,
    outputPath: request.output,
    pageSize: request.pageSize,
  });

  console.log(`Generated ${template.label} resume at ${request.output}`);
  if (request.htmlOutput) {
    console.log(`Also wrote debug HTML to ${request.htmlOutput}`);
  }
}

async function buildPdfRenderRequestFromInput(
  options: GeneratePdfOptions,
) {
  const inputPath = options.input?.trim();

  if (!inputPath) {
    throw new CliError("--input must point to a JSON file.");
  }

  let raw: string;

  try {
    raw = await readUtf8File(inputPath);
  } catch (error) {
    throw new CliError(
      `Unable to read input file \"${inputPath}\". ${error instanceof Error ? error.message : ""}`.trim(),
    );
  }

  try {
    const document = parseResumeJson(raw);
    return buildPdfRenderRequestFromDocument(document, options);
  } catch (error) {
    if (error instanceof ResumeValidationError) {
      throw new CliError(`Invalid resume JSON in \"${inputPath}\":\n${error.issues.join("\n")}`);
    }

    throw error;
  }
}

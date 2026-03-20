import type { ResumeDocument } from "../domain/resume.ts";
import {
  renderCustomSections,
  renderDocument,
  renderEducationSection,
  renderExperienceSection,
  renderProjectsSection,
  renderResumeHeader,
  renderSkillsSectionNarrative,
  renderSummarySection,
} from "../render/html.ts";
import { CJK_SANS_FONT_STACK, getSectionLabels, isCjkLanguage } from "../render/i18n.ts";
import {
  DEFAULT_SECTION_ORDER,
  type ResumeSectionKey,
  type ResumeTemplate,
  type ResumeTemplateRenderOptions,
} from "./template.ts";

const REFINED_CSS = `
  body.theme-refined {
    --page-bg: linear-gradient(180deg, #eef4f7 0%, #e8eef2 100%);
    --surface: #ffffff;
    --text: #0f1720;
    --text-soft: #344150;
    --muted: #5e6b79;
    --accent: #0f766e;
    --section-title: #123247;
    --chip-bg: #edf7f6;
    --chip-text: #12504a;
    --hero-bg: linear-gradient(135deg, #123247 0%, #0f766e 100%);
    --hero-text: #f8fcff;
    --hero-muted: rgba(248, 252, 255, 0.82);
    --sidebar-bg: linear-gradient(180deg, #f5faf9 0%, #f8fbfd 100%);
    --page-padding: 0.74in;
    --layout-gap: 1.2rem;
    --sidebar-width: 4.7cm;
    --section-spacing: 0.95rem;
    --entry-spacing: 0.76rem;
    --hero-margin-bottom: 1.2rem;
    --hero-padding: 1.15rem 1.2rem 1rem;
    --sidebar-padding: 1rem 0.9rem;
    --section-title-margin-bottom: 0.52rem;
    --entry-header-gap: 0.85rem;
    --entry-summary-margin-top: 0.36rem;
    --entry-summary-size: 0.91rem;
    --entry-summary-line-height: 1.5;
    --entry-tech-margin-top: 0.36rem;
    --entry-tech-size: 0.84rem;
    --entry-list-margin-top: 0.28rem;
    --entry-list-margin-left: 1rem;
    --entry-list-gap: 0.18rem;
    --entry-list-size: 0.9rem;
    --entry-list-line-height: 1.44;
    --skill-stack-gap: 0.5rem;
    --skill-group-gap: 0.16rem;
    --skill-group-title-size: 0.84rem;
    --skill-group-items-size: 0.84rem;
    --skill-group-items-line-height: 1.45;
    --skill-line-gap: 0.18rem;
    --skill-line-size: 0.85rem;
    --skill-line-line-height: 1.4;
    --facts-gap: 0.4rem;
    --fact-pill-height: 1.65rem;
    --fact-pill-padding: 0.12rem 0.58rem;
    --fact-pill-size: 0.78rem;
    --contact-gap: 0.32rem 0.78rem;
    --contact-font-size: 0.88rem;
    --header-radius: 22px;
    --panel-radius: 18px;
    font-family: var(--resume-body-font, "IBM Plex Sans", "Avenir Next", "Segoe UI", "Helvetica Neue", Arial, sans-serif);
    padding: 24px;
  }

  .refined-shell {
    padding: var(--page-padding);
    box-shadow: 0 24px 70px rgba(15, 23, 32, 0.1);
  }

  .theme-refined .refined-hero {
    margin-bottom: var(--hero-margin-bottom);
    padding: var(--hero-padding);
    border-radius: var(--header-radius);
    background: var(--hero-bg);
    color: var(--hero-text);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }

  .theme-refined .resume-header {
    gap: 0.7rem;
  }

  .theme-refined .resume-header-main {
    gap: 0.24rem;
  }

  .theme-refined .resume-name,
  .theme-refined .resume-title,
  .theme-refined .contact-list,
  .theme-refined .contact-item,
  .theme-refined .contact-item a {
    color: inherit;
  }

  .theme-refined .resume-name {
    font-family: var(--resume-heading-font, var(--resume-body-font, "IBM Plex Sans", "Segoe UI", sans-serif));
    font-size: clamp(2.1rem, 3.6vw, 2.8rem);
    line-height: 1;
    letter-spacing: -0.05em;
  }

  .theme-refined .resume-title {
    font-size: 1.02rem;
    color: var(--hero-muted);
    font-weight: 600;
  }

  .theme-refined .facts-list {
    gap: var(--facts-gap);
  }

  .theme-refined .fact-pill {
    background: rgba(255, 255, 255, 0.12);
    color: var(--hero-text);
    border: 1px solid rgba(255, 255, 255, 0.14);
    min-height: var(--fact-pill-height);
    padding: var(--fact-pill-padding);
    font-size: var(--fact-pill-size);
  }

  .theme-refined .contact-list {
    gap: var(--contact-gap);
    font-size: var(--contact-font-size);
    color: var(--hero-muted);
  }

  .theme-refined .contact-item {
    gap: 0.35rem;
  }

  .theme-refined .refined-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(220px, var(--sidebar-width));
    gap: var(--layout-gap);
    align-items: start;
  }

  .theme-refined .refined-main,
  .theme-refined .refined-sidebar {
    min-width: 0;
  }

  .theme-refined .refined-main {
    padding-right: 0.15rem;
  }

  .theme-refined .refined-sidebar {
    padding: var(--sidebar-padding);
    border-radius: var(--panel-radius);
    background: var(--sidebar-bg);
    border: 1px solid rgba(18, 50, 71, 0.08);
  }

  .theme-refined .section-title {
    font-family: var(--resume-heading-font, var(--resume-body-font, "IBM Plex Sans", "Segoe UI", sans-serif));
    margin-bottom: var(--section-title-margin-bottom);
    font-size: 0.74rem;
    letter-spacing: 0.18em;
    color: var(--section-title);
  }

  .theme-refined .resume-section + .resume-section {
    margin-top: var(--section-spacing);
  }

  .theme-refined .entry + .entry {
    margin-top: var(--entry-spacing);
  }

  .theme-refined .entry-header {
    gap: var(--entry-header-gap);
  }

  .theme-refined .entry-title {
    font-family: var(--resume-heading-font, var(--resume-body-font, "IBM Plex Sans", "Segoe UI", sans-serif));
    font-size: 1rem;
    font-weight: 700;
  }

  .theme-refined .entry-subtitle {
    margin-top: 0.16rem;
    font-size: 0.93rem;
    font-weight: 600;
    color: var(--text-soft);
  }

  .theme-refined .entry-meta {
    font-size: 0.84rem;
    color: var(--muted);
    line-height: 1.45;
  }

  .theme-refined .entry-summary {
    margin-top: var(--entry-summary-margin-top);
    font-size: var(--entry-summary-size);
    line-height: var(--entry-summary-line-height);
  }

  .theme-refined .entry-tech {
    margin-top: var(--entry-tech-margin-top);
    font-size: var(--entry-tech-size);
    color: var(--accent);
  }

  .theme-refined .entry-list {
    margin-top: var(--entry-list-margin-top);
    margin-left: var(--entry-list-margin-left);
    gap: var(--entry-list-gap);
    font-size: var(--entry-list-size);
    line-height: var(--entry-list-line-height);
  }

  .theme-refined .skill-stack {
    gap: var(--skill-stack-gap);
  }

  .theme-refined .skill-group {
    gap: var(--skill-group-gap);
  }

  .theme-refined .skill-group-title {
    font-size: var(--skill-group-title-size);
    color: var(--text);
    font-weight: 700;
  }

  .theme-refined .skill-group-items {
    font-size: var(--skill-group-items-size);
    line-height: var(--skill-group-items-line-height);
    color: var(--text-soft);
  }

  .theme-refined .skill-stack-narrative {
    gap: var(--skill-line-gap);
  }

  .theme-refined .skill-line {
    margin: 0;
    font-size: var(--skill-line-size);
    line-height: var(--skill-line-line-height);
    color: var(--text-soft);
  }

  .theme-refined .skill-line-title {
    color: var(--text);
    font-weight: 700;
  }

  .theme-refined .skill-line-items {
    color: var(--text-soft);
  }

  .theme-refined .summary-section .entry-summary {
    margin-top: 0;
  }

  .theme-refined .skills-section,
  .theme-refined .education-section,
  .theme-refined .summary-section {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .theme-refined .custom-section,
  .theme-refined .skills-section,
  .theme-refined .education-section {
    break-inside: auto;
    page-break-inside: auto;
  }

  .theme-refined .custom-section .entry-list,
  .theme-refined .education-section .entry-list {
    break-inside: auto;
    page-break-inside: auto;
  }

  .theme-refined .experience-section .entry,
  .theme-refined .projects-section .entry {
    break-inside: auto;
    page-break-inside: auto;
  }

  .theme-refined .experience-section .entry-header,
  .theme-refined .projects-section .entry-header,
  .theme-refined .experience-section .entry-summary,
  .theme-refined .projects-section .entry-summary,
  .theme-refined .experience-section .entry-tech,
  .theme-refined .projects-section .entry-tech {
    break-after: avoid-page;
    page-break-after: avoid;
  }

  .theme-refined .experience-section .entry-list,
  .theme-refined .projects-section .entry-list {
    break-before: avoid-page;
    page-break-before: avoid;
  }

  @media (max-width: 860px) {
    body.theme-refined {
      padding: 12px;
    }

    .refined-shell {
      padding: 1rem;
    }

    .theme-refined .refined-body {
      grid-template-columns: 1fr;
    }

    .theme-refined .refined-main {
      padding-right: 0;
    }
  }

  @media print {
    body.theme-refined {
      padding: 0;
      background: #ffffff;
    }

    .refined-shell {
      padding: 0;
      box-shadow: none;
    }

    .theme-refined .refined-hero {
      box-shadow: none;
      margin-bottom: 0.9rem;
    }

    .theme-refined .experience-section,
    .theme-refined .projects-section,
    .theme-refined .custom-section,
    .theme-refined .skills-section,
    .theme-refined .education-section {
      break-inside: auto;
      page-break-inside: auto;
    }

    .theme-refined .experience-section .entry,
    .theme-refined .projects-section .entry {
      break-inside: auto;
      page-break-inside: auto;
    }
  }
`;

export const refinedTemplate: ResumeTemplate = {
  id: "refined",
  label: "Refined CN",
  description: "A polished split layout with stronger typography, cleaner hierarchy, and better Chinese resume density.",
  render(resume: ResumeDocument, options?: ResumeTemplateRenderOptions): string {
    const order = options?.sectionOrder ?? DEFAULT_SECTION_ORDER;
    const labels = getSectionLabels(options?.language ?? "en");

    const sectionRenderers: Record<ResumeSectionKey, () => string> = {
      summary: () => renderSummarySection(resume.basics.summary, labels.summary),
      experience: () => renderExperienceSection(resume.experience, labels.experience),
      projects: () => renderProjectsSection(resume.projects, labels.projects),
      skills: () => renderSkillsSectionNarrative(resume.skills, labels.skills),
      education: () => renderEducationSection(resume.education, labels.education),
      custom: () => renderCustomSections(resume.customSections),
    };

    const hasCustomOrder = !!options?.sectionOrder;
    let bodyHtml: string;

    if (hasCustomOrder) {
      bodyHtml = order
        .map((key) => sectionRenderers[key]())
        .filter(Boolean)
        .join("\n");
    } else {
      const mainKeys = new Set<ResumeSectionKey>(["experience", "projects", "custom"]);
      const sidebarKeys = new Set<ResumeSectionKey>(["summary", "skills", "education"]);

      const mainSections = order
        .filter((key) => mainKeys.has(key))
        .map((key) => sectionRenderers[key]())
        .filter(Boolean)
        .join("\n");

      const sidebarSections = order
        .filter((key) => sidebarKeys.has(key))
        .map((key) => sectionRenderers[key]())
        .filter(Boolean)
        .join("\n");

      bodyHtml = `
        <div class="refined-body">
          <div class="refined-main">${mainSections}</div>
          ${sidebarSections ? `<aside class="refined-sidebar">${sidebarSections}</aside>` : ""}
        </div>
      `;
    }

    return renderDocument({
      pageTitle: `${resume.basics.name} | Resume`,
      bodyClass: "theme-refined",
      language: options?.language,
      css: [options?.fontFaceCss ?? "", REFINED_CSS, renderRefinedTypographyCss(options)]
        .filter(Boolean)
        .join("\n"),
      content: `
        <main class="page refined-shell">
          <section class="refined-hero">
            ${renderResumeHeader(resume)}
          </section>
          ${bodyHtml}
        </main>
      `,
    });
  },
};

function renderRefinedTypographyCss(options?: ResumeTemplateRenderOptions): string {
  const declarations: string[] = [];

  if (options?.bodyFontFamily) {
    declarations.push(`--resume-body-font: ${options.bodyFontFamily};`);
  }

  if (options?.headingFontFamily) {
    declarations.push(`--resume-heading-font: ${options.headingFontFamily};`);
  }

  if (options?.accentColor) {
    declarations.push(`--accent: ${options.accentColor};`);
  }

  if (isCjkLanguage(options?.language ?? "en") && !options?.bodyFontFamily) {
    declarations.push(`--resume-body-font: ${CJK_SANS_FONT_STACK};`);
    declarations.push(`--resume-heading-font: ${CJK_SANS_FONT_STACK};`);
  }

  if (options?.density !== "airy") {
    declarations.push("--page-padding: 0.66in;");
    declarations.push("--layout-gap: 0.92rem;");
    declarations.push("--sidebar-width: 4.15cm;");
    declarations.push("--section-spacing: 0.66rem;");
    declarations.push("--entry-spacing: 0.48rem;");
    declarations.push("--hero-margin-bottom: 0.92rem;");
    declarations.push("--hero-padding: 0.96rem 1rem 0.86rem;");
    declarations.push("--sidebar-padding: 0.8rem 0.72rem;");
    declarations.push("--section-title-margin-bottom: 0.34rem;");
    declarations.push("--entry-header-gap: 0.62rem;");
    declarations.push("--entry-summary-margin-top: 0.24rem;");
    declarations.push("--entry-summary-size: 0.88rem;");
    declarations.push("--entry-summary-line-height: 1.36;");
    declarations.push("--entry-tech-margin-top: 0.22rem;");
    declarations.push("--entry-tech-size: 0.79rem;");
    declarations.push("--entry-list-margin-top: 0.16rem;");
    declarations.push("--entry-list-margin-left: 0.88rem;");
    declarations.push("--entry-list-gap: 0.1rem;");
    declarations.push("--entry-list-size: 0.85rem;");
    declarations.push("--entry-list-line-height: 1.3;");
    declarations.push("--skill-stack-gap: 0.32rem;");
    declarations.push("--skill-group-gap: 0.08rem;");
    declarations.push("--skill-group-title-size: 0.79rem;");
    declarations.push("--skill-group-items-size: 0.79rem;");
    declarations.push("--skill-group-items-line-height: 1.28;");
    declarations.push("--skill-line-gap: 0.08rem;");
    declarations.push("--skill-line-size: 0.8rem;");
    declarations.push("--skill-line-line-height: 1.26;");
    declarations.push("--facts-gap: 0.26rem;");
    declarations.push("--fact-pill-height: 1.4rem;");
    declarations.push("--fact-pill-padding: 0.04rem 0.46rem;");
    declarations.push("--fact-pill-size: 0.72rem;");
    declarations.push("--contact-gap: 0.22rem 0.56rem;");
    declarations.push("--contact-font-size: 0.8rem;");
  }

  if (declarations.length === 0) {
    return "";
  }

  return `
    body.theme-refined {
      ${declarations.join("\n")}
    }
  `;
}

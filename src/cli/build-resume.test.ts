import { describe, expect, test } from "bun:test";
import {
  buildPdfRenderRequest,
  buildPdfRenderRequestFromDocument,
  buildResumeDocument,
} from "./build-resume.ts";

describe("buildResumeDocument", () => {
  test("builds a resume from repeated CLI flags", () => {
    const document = buildResumeDocument({
      name: "Jordan Lee",
      title: "Product Engineer",
      email: "jordan@example.com",
      summary: "Product-minded engineer.",
      fact: ["4 years frontend experience", "Open to relocation"],
      link: [
        "GitHub|https://github.com/jordanlee",
        "LinkedIn|https://linkedin.com/in/jordanlee",
      ],
      experience: [
        "role=Senior Product Engineer;company=Northstar Labs;start=2022;end=Present;location=Remote;summary=Led the frontend architecture.",
      ],
      experienceBullet: [
        "0|Built a design-system-based UI platform.",
        "0|Improved onboarding completion by 18%.",
      ],
      experienceTech: ["0|TypeScript, React, Bun"],
      project: [
        "name=Resume Studio;role=Creator;url=https://github.com/jordanlee/resume-studio;summary=A template-driven resume renderer.",
      ],
      projectBullet: ["0|Designed a normalized resume schema."],
      projectTech: ["0|TypeScript, Bun, HTML, CSS"],
      education: [
        "institution=University of Washington;degree=B.S. in Computer Science;start=2015;end=2019;location=Seattle, WA",
      ],
      educationHighlight: [
        "0|Focused on human-computer interaction and distributed systems.",
      ],
      skillGroup: ["Languages|TypeScript, JavaScript, SQL"],
      extra: ["Certifications|AWS Certified Cloud Practitioner"],
    });

    expect(document.basics.name).toBe("Jordan Lee");
    expect(document.basics.facts).toEqual([
      "4 years frontend experience",
      "Open to relocation",
    ]);
    expect(document.experience[0]?.highlights.length).toBe(2);
    expect(document.experience[0]?.technologies).toEqual([
      "TypeScript",
      "React",
      "Bun",
    ]);
    expect(document.projects[0]?.technologies).toContain("CSS");
    expect(document.skills[0]?.items).toContain("SQL");
    expect(document.customSections[0]?.title).toBe("Certifications");
  });

  test("captures typography options for custom fonts", () => {
    const request = buildPdfRenderRequest({
      name: "Jordan Lee",
      title: "Product Engineer",
      summary: "Product-minded engineer.",
      skillGroup: ["Languages|TypeScript, JavaScript"],
      density: "compact",
      themeColor: "#0f766e",
      fontFamily: '"IBM Plex Sans", sans-serif',
      headingFontFamily: '"Newsreader", serif',
      fontFace: [
        "family=IBM Plex Sans;path=/tmp/ibm-plex-sans-regular.ttf;weight=400",
        "family=Newsreader;path=/tmp/newsreader-bold.ttf;weight=700",
      ],
    });

    expect(request.document.basics.name).toBe("Jordan Lee");
    expect(request.density).toBe("compact");
    expect(request.theme.accentColor).toBe("#0f766e");
    expect(request.typography.bodyFontFamily).toBe('"IBM Plex Sans", sans-serif');
    expect(request.typography.headingFontFamily).toBe('"Newsreader", serif');
    expect(request.typography.fontFaces).toHaveLength(2);
    expect(request.typography.fontFaces[0]?.family).toBe("IBM Plex Sans");
  });

  test("accepts repeated scalar flags emitted as arrays by the CLI parser", () => {
    const document = buildResumeDocument({
      name: ["田浪"] as unknown as string,
      title: ["Web前端开发工程师"] as unknown as string,
      email: ["tianlang777@foxmail.com"] as unknown as string,
      phone: ["17674519579"] as unknown as string,
      fact: ["4年前端开发经验", "男｜25岁"],
      summary: ["覆盖官网、后台管理系统、H5 与小程序场景。"] as unknown as string,
      skillGroup: ["前端框架|React, Vue3, TypeScript"],
    });

    expect(document.basics.name).toBe("田浪");
    expect(document.basics.title).toBe("Web前端开发工程师");
    expect(document.basics.email).toBe("tianlang777@foxmail.com");
    expect(document.basics.phone).toBe("17674519579");
    expect(document.basics.facts).toEqual(["4年前端开发经验", "男｜25岁"]);
  });

  test("tolerates boolean false defaults from the CLI parser", () => {
    const request = buildPdfRenderRequest({
      name: "田浪",
      title: "Web前端开发工程师",
      summary: "覆盖官网、后台管理系统、H5 与小程序场景。",
      skillGroup: ["前端框架|React, Vue3, TypeScript"],
      pageSize: false as unknown as string,
      density: false as unknown as string,
      sectionOrder: false as unknown as string,
      themeColor: false as unknown as string,
      fontFamily: false as unknown as string,
      headingFontFamily: false as unknown as string,
    });

    expect(request.pageSize).toBe("letter");
    expect(request.density).toBe("compact");
    expect(request.sectionOrder).toEqual([
      "summary",
      "experience",
      "projects",
      "custom",
      "skills",
      "education",
    ]);
    expect(request.theme.accentColor).toBeUndefined();
    expect(request.typography.bodyFontFamily).toBeUndefined();
    expect(request.typography.headingFontFamily).toBeUndefined();
  });

  test("accepts airy density explicitly", () => {
    const request = buildPdfRenderRequest({
      name: "田浪",
      title: "Web前端开发工程师",
      summary: "覆盖官网、后台管理系统、H5 与小程序场景。",
      skillGroup: ["前端框架|React, Vue3, TypeScript"],
      density: "airy",
    });

    expect(request.density).toBe("airy");
  });

  test("builds a PDF render request from an existing document", () => {
    const document = buildResumeDocument({
      name: "田浪",
      title: "Web前端开发工程师",
      summary: "覆盖官网、后台管理系统、H5 与小程序场景。",
      skillGroup: ["前端框架|React, Vue3, TypeScript"],
    });

    const request = buildPdfRenderRequestFromDocument(document, {
      input: "./assets/sample.resume.json",
      theme: "refined",
      language: "zh",
      output: "./dist/sample.pdf",
      htmlOutput: "./dist/sample.html",
    });

    expect(request.document.basics.name).toBe("田浪");
    expect(request.templateId).toBe("refined");
    expect(request.language).toBe("zh");
    expect(request.output).toBe("./dist/sample.pdf");
    expect(request.htmlOutput).toBe("./dist/sample.html");
  });
});

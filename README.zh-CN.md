# resumejson

中文版文档。英文文档见 [README.md](./README.md)。

`resumejson` 是一个以 Bun 为优先运行时的 CLI，用来把结构化的简历 JSON 渲染成 HTML，并进一步导出为 PDF。它适合脚本化流程、本地批量生成，以及 agent 自动产出简历的场景。

当前推荐工作流是：

- 先生成一个 `xxx.resume.json`
- 再用 `resumejson` 把它转成 HTML
- 最后把 HTML 打印成 PDF

命令行显式参数模式依然保留，但对于真实项目和 agent 场景，优先推荐 JSON 输入。

## 安装

项目本地开发：

```bash
bun install
```

发布到 npm 后全局安装：

```bash
bun add -g resumejson
```

安装后可直接运行：

```bash
resumejson --help
```

## 安装 Agent Skill

这个仓库同时提供 `agent-resume` skill。

从 GitHub 安装：

```bash
bunx skills add https://github.com/LianTianNo1/resumejson --skill agent-resume
```

本地开发时可以这样查看和安装：

```bash
bunx skills add . --list
bunx skills add . --skill agent-resume
```

## 快速开始

查看内置模板：

```bash
resumejson templates
```

从 JSON 文件生成 HTML 和 PDF：

```bash
resumejson generate pdf \
  --input ./assets/sample.resume.json \
  --theme refined \
  --density compact \
  --language zh \
  --html-output ./dist/sample.html \
  --output ./dist/sample.pdf
```

如果你想先调样式、先看 HTML：

```bash
resumejson generate pdf \
  --input ./assets/sample.resume.json \
  --theme refined \
  --html-output ./dist/sample.html \
  --output ./dist/sample.pdf
```

## 简历 JSON 结构

`resumejson` 期望输入一个标准化简历文档，大致结构如下：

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

完整示例见 `assets/sample.resume.json`。

## 命令

- `resumejson templates`：列出内置模板
- `resumejson generate pdf`：先渲染 HTML，再导出 PDF

## 重要参数

- `--input`：传入标准化 `*.resume.json` 文件路径
- `--theme`：`refined`、`professional`、`minimal`、`classic`
- `--density`：`compact` 或 `airy`，默认 `compact`
- `--language`：分节标题语言，例如 `zh`、`en`
- `--html-output`：输出 HTML，便于调试样式
- `--output`：PDF 输出路径
- `--page-size`：`letter` 或 `a4`
- `--theme-color`：覆盖强调色
- `--font-family`：正文字体栈
- `--heading-font-family`：标题字体栈
- `--font-face`：嵌入本地字体文件

## 命令行显式参数模式

如果只是做小型脚本或快速实验，也可以继续直接传参数：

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

但对于复杂简历和 agent 自动化，优先推荐 `--input`。

## PDF 导出说明

`resumejson` 会先生成 HTML，再通过 Playwright 驱动浏览器打印成 PDF。

如果浏览器无法启动，可安装 Chromium：

```bash
bunx playwright install chromium
```

## Agent Skill 工作流

这个仓库提供了 `agent-resume` skill。

现在推荐 agent 采用下面的流程：

1. 收集候选人背景信息
2. 收集目标 JD
3. 基于真实经历进行改写与定制
4. 生成 `xxx.resume.json`
5. 调用 `resumejson generate pdf --input ./path/to/xxx.resume.json ...`
6. 返回 PDF 路径，必要时附上 HTML 路径便于调试

## 发布到 npm

```bash
npm login
npm publish
```

## 开发

```bash
bun install
bun test
bun run build
```

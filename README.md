# rubric-md

[![CI](https://github.com/isatimur/rubric-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/rubric-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/rubric-md)](https://github.com/isatimur/rubric-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-0d1a33)](https://isatimur.github.io/rubric-md/)

Write grading criteria in Markdown and print a clear rubric, with student score sheets.

![A printed rubric in the academic theme: five criteria down the side, four levels across](site/shots/academic-rubric.jpg)

rubric-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/rubric-md/

## What it does

- Reads one Markdown file: levels with point ranges, weighted criteria, and a descriptor for each level.
- Prints the full rubric table, a student version with tick boxes, and a class summary.
- Reads a scores file (CSV, YAML or JSON) and prints a score sheet for each student, with the total and the weighted percentage.
- Checks your work: weights add up to 100, every level has a descriptor, every score fits a level.
- Supports single-point rubrics, landscape and portrait pages, A4 and US Letter.
- Ships five themes, each with its own type and layout.
- Escapes all user text. Sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/rubric-md
/plugin install rubric-md@rubric-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/rubric-md
```

Command line (Node 20 or newer). The package is not on npm yet, so run it from GitHub:

```bash
npx github:isatimur/rubric-md render essay.md --out essay.html
```

## Ask your agent

> Make a rubric for my Year 10 persuasive essay. Five criteria, four levels. Then print a score sheet for each student from this spreadsheet.

The skill will:

1. Ask for the levels, criteria and weights it does not have yet.
2. Write the Markdown file next to your notes.
3. Validate it and fix every problem it finds.
4. Show three themes side by side, so you can pick one.
5. Render the pages and open them for you to print.

The skill never invents your criteria or your students' scores.

## The file

```markdown
---
title: Persuasive Essay
theme: academic
scores: essay.scores.csv
---

Write 600 to 800 words. Take a clear position.

## Levels
- Exemplary | 4
- Proficient | 3
- Developing | 2
- Beginning | 0-1

## Criteria
### Thesis and argument (30%) {thesis}
- Exemplary: A bold, arguable claim that the whole essay serves.
- Proficient: A clear claim that most of the essay supports.
- Developing: The claim is present but broad.
- Beginning: No clear claim.
```

The scores file has one row per student and one column per criterion:

```csv
student,thesis,evidence,comment
Amara Okafor,4,3,Strong counter-argument.
```

## Themes

| | |
| --- | --- |
| ![Academic theme](site/shots/academic-rubric.jpg) **academic**: a journal page, one oxblood accent | ![Bright theme](site/shots/bright-rubric.jpg) **bright**: a primary classroom, a colour for each level |
| ![Lab theme](site/shots/lab-rubric.jpg) **lab**: graph paper and handwritten weights | ![Forensics theme](site/shots/forensics-rubric.jpg) **forensics**: a judge's ballot, navy and brass |
| ![Critique theme](site/shots/critique-rubric.jpg) **critique**: a studio wall sheet, black grid and acid yellow | |

More in [skills/rubric-md/references/themes.md](skills/rubric-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/rubric-md.mjs <command>`.

```text
rubric-md validate <rubric.md> [--scores scores.csv]
rubric-md render   <rubric.md> [--scores ...] [--view all|rubric|student|sheets|summary]
                   [--theme <id>] [--paper a4|letter] [--orientation landscape|portrait] [--out rubric.html]
rubric-md preview  <rubric.md> [--themes a,b,c|all] [--out previews.html]
rubric-md template <rubric.md>                  # an empty scores CSV header
rubric-md pdf      <rubric.html> [--out rubric.pdf]    # only when Playwright is installed
rubric-md themes
```

The format is in [skills/rubric-md/references/schema.md](skills/rubric-md/references/schema.md) and [schema/rubric-md.schema.json](schema/rubric-md.schema.json). The examples in [examples/](examples/) are fictional: a persuasive essay, a science fair project, a ceramics critique, a single-point group presentation and a French oral exam.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper x orientation prints one PDF page per sheet (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.

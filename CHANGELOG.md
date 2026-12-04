# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-04

First release.

### Added

- Agent skill `rubric-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a rubric Markdown file, validates it, shows theme previews and renders the pages.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `template`, `pdf` and `themes`.
- Rubric format: YAML front matter, `## Levels` with point ranges, `## Criteria` with weights and one descriptor per level. Analytic and single-point modes.
- Pages: the full rubric table, a student version with tick boxes, a score sheet for each student, a class summary and a level-count page.
- Scores from CSV (comma or semicolon, decimal commas), YAML or JSON. `validate` checks that weights add up to 100 and every score fits a level.
- Landscape and portrait, A4 and US Letter. The text shrinks to fit each page.
- Five themes: `academic`, `bright`, `critique`, `lab` and `forensics`.
- Printed labels in English, French, Spanish, German and Portuguese, with overrides. Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Five fictional examples and a website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/rubric-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/rubric-md/releases/tag/v0.1.0

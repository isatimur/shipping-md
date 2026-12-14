# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-14

First release.

### Added

- Agent skill `shipping-md` for Claude Code, Cursor, Codex and other agents. The skill collects the orders, writes a JSON file, validates it, shows theme previews and renders the documents.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- Four documents: shipping labels (4 x 6 in, or 2 or 4 up on A4 and Letter), packing slips, a customs summary (informational, not an official form) and a pick list.
- Code 128 barcodes for order numbers, drawn in SVG. A decode round-trip test checks them.
- Addresses in local order for the US, UK, Germany and Japan, and right to left for Arabic.
- Five themes: `freight`, `kraft`, `airmail`, `thermal` and `harbour`.
- Five fictional examples. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/shipping-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/shipping-md/releases/tag/v0.1.0

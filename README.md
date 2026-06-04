# readme-forge

> AI-powered README generator. Point it at any local repo or GitHub URL and get a professional README in seconds.

```
$ readme-forge expressjs/express --output README.md

  ◆ readme-forge

  ✔ Target resolved: /tmp/readme-forge-express
  ✔ Found 89 files, 42,301 lines
  ✔ Languages: JavaScript, Markdown, JSON
  → Generating README with Nemotron-Ultra...

# Express

> Fast, unopinionated, minimalist web framework for Node.js

[![npm version](https://badge.fury.io/js/express.svg)](https://www.npmjs.com/package/express)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Express is a minimal and flexible Node.js web application framework that
provides a robust set of features for web and mobile applications...
```

---

## Install

```bash
npm install -g readme-forge
# or without installing:
npx readme-forge .
```

**Get your free NVIDIA API key:** [build.nvidia.com](https://build.nvidia.com)

## Usage

```bash
# Generate README for current directory
readme-forge .

# Generate for a GitHub repo
readme-forge expressjs/express
readme-forge facebook/react
readme-forge https://github.com/sindresorhus/execa

# Write directly to README.md
readme-forge . --output README.md

# Overwrite existing README
readme-forge . --output README.md --overwrite

# Minimal style (shorter output)
readme-forge . --style minimal

# Pass API key directly
readme-forge . --api-key nvapi-...

# Pipe to a file manually
readme-forge . > README.md
```

## Options

| Option | Default | Description |
|--------|---------|-------------|
| `--api-key` | `$NVIDIA_API_KEY` | NVIDIA NIM API key |
| `--output <file>` | stdout | Write to file instead of stdout |
| `--style` | `full` | `full` (with badges, tables) or `minimal` |
| `--overwrite` | false | Overwrite existing README without asking |

## What It Generates

From your code, readme-forge extracts:
- **Project name** — from `package.json`, `Cargo.toml`, `go.mod`, etc.
- **Language** — detected from file extensions
- **Dependencies** — listed and explained
- **Entry points** — `index.ts`, `main.py`, `cmd/`, etc.
- **Scripts** — `package.json` scripts, `Makefile` targets
- **Structure** — folder layout and key files

Then generates:
- Tagline
- Project description
- Features list (inferred from code)
- Installation instructions
- Usage examples with realistic CLI/code snippets
- Configuration (env vars, flags)
- Contributing guide
- License section
- Badges row

## Powered By

- **`nvidia/nemotron-3-ultra-550b-a55b`** — 550B param reasoning model (free on NVIDIA NIM)

## Zero Dependencies

Only Node.js built-ins. No `node_modules`, no supply chain risk. Requires Node.js 18+ and `git` for cloning GitHub repos.

## License

MIT

## Privacy

Your code is sent to NVIDIA's NIM inference API. Do not run readme-forge on repositories containing secrets, private keys, or sensitive business logic you cannot share with a third-party API provider. The code sample is truncated to 8,000 characters.

## Privacy

Your code is sent to NVIDIA's NIM inference API. Do not run readme-forge on repositories containing secrets, private keys, or sensitive business logic you cannot share with a third-party API provider. The code sample is truncated to 8,000 characters.

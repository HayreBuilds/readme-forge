# 🔨 readme-forge

[![Build Status](https://img.shields.io/github/actions/workflow/status/HayreBuilds/readme-forge/ci.yml?branch=main)](https://github.com/HayreBuilds/readme-forge/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![NVIDIA NIM](https://img.shields.io/badge/NVIDIA-NIM-76B900?logo=nvidia&logoColor=white)](https://build.nvidia.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/HayreBuilds/readme-forge/pulls)

**AI-powered README generator for your codebases. High-quality documentation from your source code in seconds.**

> Documentation shouldn't be a chore. **readme-forge** analyzes your entire codebase—local or remote—and generates a professional, structured README that captures exactly what your project does.

---

## 🚀 Quick Start

```bash
# Generate a README for a remote GitHub repository
npx readme-forge vercel/next.js

# Generate for your current local directory
readme-forge .
```

---

## ✨ Key Features

- **🔍 Deep Code Analysis**: Scans your source files to understand architecture and features.
- **📄 Remote & Local**: Point it at a GitHub URL or a local folder.
- **🧠 Powered by NVIDIA NIM**: Uses `Nemotron-Ultra` (550B) for high-fidelity writing.
- **🎨 Multiple Templates**: Generates Hero sections, Feature grids, Installation guides, and more.
- **⚡ Fast & Efficient**: Indexes your code structure to focus the AI on the most important parts.

---

## 💻 Installation

```bash
npm install -g readme-forge
```

---

## 🛠️ Usage Examples

### Generate for a Specific Branch
```bash
readme-forge https://github.com/facebook/react --branch main
```

### Advanced Generation
```bash
# Custom output file
readme-forge . --output PREVIEW.md

# Focus on specific directories
readme-forge . --include "src/core, src/api"

# Use a specific NVIDIA model
readme-forge . --model nemotron-4-340b-instruct
```

---

## 🔍 How it Works

1. **Code Walker**: Recursively scans the directory, ignoring `node_modules`, `.git`, and build artifacts.
2. **Context Compression**: Extracts function signatures, exported classes, and package metadata.
3. **AI Generation**: Streams the content from `nvidia/nemotron-4-340b-instruct` based on a specialized "Premium README" prompt.
4. **Markdown Polish**: Applies formatting, tables, and standard headers.

---

## ⚙️ Configuration Options

| Option | Default | Description |
|:---|:---|:---|
| `--output <file>` | `README.md` | Name of the generated file |
| `--model <id>` | `nemotron-ultra` | NVIDIA model ID |
| `--include <glob>` | `**/*` | Files to include in analysis |
| `--exclude <glob>` | (standard) | Files to skip (node_modules, etc.) |

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 💖 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=HayreBuilds/readme-forge&type=Date)](https://star-history.com/#HayreBuilds/readme-forge&Date)

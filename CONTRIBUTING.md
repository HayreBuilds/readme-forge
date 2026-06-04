# Contributing to readme-forge

PRs welcome! Here's how to get started.

## Development setup

```bash
git clone https://github.com/yourusername/readme-forge
cd readme-forge
npm install
export NVIDIA_API_KEY="nvapi-..."
ts-node src/index.ts . --style minimal
```

## Adding a language

Edit `LANG_MAP` in `src/walker.ts` to add support for new file extensions.

## Improving the prompt

The main prompt is in `src/generator.ts`. Experiment with different system prompts and let us know what improves quality.

## Reporting issues

Please include: Node.js version, OS, repo type (Python/TypeScript/etc.), and the error message.

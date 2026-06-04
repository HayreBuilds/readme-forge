#!/usr/bin/env node
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { execSync } from "child_process";
import { analyzeRepo, buildCodeSample } from "./walker.js";
import { streamReadme } from "./generator.js";

const VERSION = "1.0.0";
const HELP = `
readme-forge v${VERSION} — AI-powered README generator

Usage:
  readme-forge [path]           Generate README for a local directory
  readme-forge user/repo        Clone and generate for a GitHub repo
  readme-forge https://...      Clone and generate for a GitHub URL

Options:
  --api-key <key>   NVIDIA NIM API key (or NVIDIA_API_KEY env var)
  --output <file>   Output file (default: stdout, or --output README.md to write file)
  --style <style>   "full" (default) or "minimal"
  --overwrite       Overwrite existing README.md without asking
  -v, --version     Print version
  -h, --help        Show help

Environment:
  NVIDIA_API_KEY    Your NVIDIA NIM API key (free at https://build.nvidia.com)

Examples:
  readme-forge .
  readme-forge ../my-project --output README.md
  readme-forge expressjs/express --style minimal
  readme-forge https://github.com/sindresorhus/execa
`;

const R = "\x1b[0m", B = "\x1b[1m", DIM = "\x1b[2m";
const GR = "\x1b[32m", CY = "\x1b[36m", YE = "\x1b[33m", RE = "\x1b[31m";
const c = (col: string, t: string) => process.stderr.isTTY ? `${col}${t}${R}` : t;

function log(msg: string) { process.stderr.write(`  ${c(CY, "→")} ${msg}\n`); }
function ok(msg: string)  { process.stderr.write(`  ${c(GR, "✔")} ${msg}\n`); }
function err(msg: string) { process.stderr.write(`  ${c(RE, "✖")} ${msg}\n`); }

function isGitHubRef(s: string) {
  return /^https?:\/\/github\.com\/.+\/.+/.test(s) || /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s);
}

function cloneRepo(ref: string): { dir: string; isTemp: boolean } {
  const url = ref.startsWith("http") ? ref : `https://github.com/${ref}`;
  const tmp = path.join(os.tmpdir(), `readme-forge-${Date.now()}`);
  log(`Cloning ${url} ...`);
  try {
    execSync(`git clone --depth=1 --single-branch ${url} ${tmp}`, { stdio: "ignore" });
  } catch {
    throw new Error(`Failed to clone: ${url}`);
  }
  return { dir: tmp, isTemp: true };
}

function parseArgs(argv: string[]) {
  const opts = {
    target: ".",
    apiKey: process.env.NVIDIA_API_KEY ?? "",
    output: "",
    style: "full" as "full" | "minimal",
    overwrite: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "-h" || a === "--help") { process.stdout.write(HELP); process.exit(0); }
    if (a === "-v" || a === "--version") { process.stdout.write(`readme-forge v${VERSION}\n`); process.exit(0); }
    if (a === "--overwrite") { opts.overwrite = true; continue; }
    if (a === "--api-key" && argv[i+1]) { opts.apiKey = argv[++i]!; continue; }
    if (a === "--output" && argv[i+1]) { opts.output = argv[++i]!; continue; }
    if (a === "--style" && argv[i+1]) { opts.style = argv[++i] as "full" | "minimal"; continue; }
    if (!a.startsWith("-")) opts.target = a;
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (!opts.apiKey) {
    err("NVIDIA API key required. Set NVIDIA_API_KEY or use --api-key");
    process.stderr.write(`  Get your free key at: ${c(CY, "https://build.nvidia.com")}\n`);
    process.exit(1);
  }

  process.stderr.write(`\n  ${c(B, c(CY, "◆ readme-forge"))}\n\n`);

  let targetDir = opts.target;
  let isTemp = false;

  if (isGitHubRef(opts.target) && !fs.existsSync(opts.target)) {
    const clone = cloneRepo(opts.target);
    targetDir = clone.dir;
    isTemp = clone.isTemp;
  } else if (!fs.existsSync(targetDir)) {
    err(`Path not found: ${targetDir}`);
    process.exit(1);
  }

  try {
    log(`Analyzing ${c(B, targetDir)} ...`);
    const summary = analyzeRepo(path.resolve(targetDir));
    ok(`Found ${summary.files.length} files, ${summary.totalLines.toLocaleString()} lines`);

    const langs = Object.entries(summary.languages).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([l]) => l).join(", ");
    ok(`Languages: ${langs}`);

    if (summary.hasReadme && opts.output && !opts.overwrite) {
      process.stderr.write(`  ${c(YE, "⚠")} README.md already exists. Use --overwrite to replace it.\n`);
    }

    log("Generating README with Nemotron-Ultra...\n");
    const codeSample = buildCodeSample(summary.files);

    let readme = "";
    for await (const token of streamReadme(summary, codeSample, opts.apiKey)) {
      if (!opts.output) process.stdout.write(token);
      readme += token;
    }

    if (opts.output) {
      const outPath = path.resolve(targetDir !== opts.target ? opts.target : ".", opts.output);
      fs.writeFileSync(outPath, readme, "utf-8");
      process.stderr.write(`\n`);
      ok(`Written to ${c(B, outPath)}`);
    } else {
      process.stderr.write(`\n`);
    }

    ok("Done!");
  } finally {
    if (isTemp) {
      try { fs.rmSync(targetDir, { recursive: true, force: true }); } catch {}
    }
  }
}

main().catch(e => { err((e as Error).message); process.exit(1); });

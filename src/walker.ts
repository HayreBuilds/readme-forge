import * as fs from "fs";
import * as path from "path";

const SKIP_DIRS = new Set(["node_modules",".git","dist","build",".next","__pycache__",".cache","vendor",".venv","venv","coverage","target","out"]);
const CODE_EXTS = new Set([".ts",".tsx",".js",".jsx",".mjs",".py",".rb",".go",".rs",".java",".kt",".c",".cpp",".cs",".php",".swift",".dart",".lua",".sql",".graphql",".sh",".yaml",".yml",".toml",".vue",".svelte",".html",".css",".scss",".tf"]);
const MAX_SIZE = 128 * 1024;

export interface FileInfo {
  path: string;
  rel: string;
  ext: string;
  size: number;
  lines: number;
  content: string;
}

export interface RepoSummary {
  name: string;
  rootPath: string;
  files: FileInfo[];
  packageJson: Record<string, unknown> | null;
  hasReadme: boolean;
  totalLines: number;
  languages: Record<string, number>;
  entryPoints: string[];
  configFiles: string[];
}

const LANG_MAP: Record<string, string> = {
  ".ts":"TypeScript",".tsx":"TypeScript",".js":"JavaScript",".jsx":"JavaScript",
  ".py":"Python",".rb":"Ruby",".go":"Go",".rs":"Rust",".java":"Java",
  ".kt":"Kotlin",".c":"C",".cpp":"C++",".cs":"C#",".php":"PHP",
  ".swift":"Swift",".dart":"Dart",".sql":"SQL",".graphql":"GraphQL",
  ".sh":"Bash",".yaml":"YAML",".yml":"YAML",".toml":"TOML",
  ".vue":"Vue",".svelte":"Svelte",".html":"HTML",".css":"CSS",
  ".scss":"SCSS",".tf":"Terraform",
};

export function analyzeRepo(rootPath: string): RepoSummary {
  const files: FileInfo[] = [];
  let totalLines = 0;
  const languages: Record<string, number> = {};

  function walk(dir: string) {
    let entries: fs.Dirent[];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name));
      } else if (e.isFile()) {
        const fullPath = path.join(dir, e.name);
        const ext = path.extname(e.name).toLowerCase();
        if (!CODE_EXTS.has(ext)) continue;
        try {
          const stat = fs.statSync(fullPath);
          if (stat.size > MAX_SIZE || stat.size === 0) continue;
          const content = fs.readFileSync(fullPath, "utf-8");
          const lines = content.split("\n").length;
          totalLines += lines;
          const lang = LANG_MAP[ext] ?? "Other";
          languages[lang] = (languages[lang] ?? 0) + lines;
          files.push({ path: fullPath, rel: path.relative(rootPath, fullPath), ext, size: stat.size, lines, content });
        } catch { continue; }
      }
    }
  }
  walk(rootPath);

  let packageJson: Record<string, unknown> | null = null;
  const pkgPath = path.join(rootPath, "package.json");
  if (fs.existsSync(pkgPath)) {
    try { packageJson = JSON.parse(fs.readFileSync(pkgPath, "utf-8")); } catch {}
  }

  const hasReadme = fs.existsSync(path.join(rootPath, "README.md")) || fs.existsSync(path.join(rootPath, "readme.md"));

  const entryPoints = files
    .filter(f => /\/(index|main|app|server|cli)\.(ts|js|py|go|rs)$/.test(f.rel))
    .map(f => f.rel);

  const configFiles = ["package.json","Cargo.toml","go.mod","pyproject.toml","composer.json","Gemfile","pom.xml","build.gradle"]
    .filter(c => fs.existsSync(path.join(rootPath, c)));

  return {
    name: packageJson?.["name"] as string ?? path.basename(rootPath),
    rootPath, files, packageJson, hasReadme,
    totalLines, languages, entryPoints, configFiles,
  };
}

export function buildCodeSample(files: FileInfo[], maxChars = 8000): string {
  const sorted = [...files].sort((a, b) => {
    const aScore = /index|main|app|server|cli/.test(a.rel) ? 0 : 1;
    const bScore = /index|main|app|server|cli/.test(b.rel) ? 0 : 1;
    return aScore - bScore;
  });
  let out = "";
  for (const f of sorted) {
    const sample = f.content.slice(0, 1500);
    out += `\n\n// File: ${f.rel}\n${sample}${f.content.length > 1500 ? "\n... (truncated)" : ""}`;
    if (out.length > maxChars) break;
  }
  return out;
}

// buildShortSample returns a condensed sample focused on exports and types
export function buildShortSample(files: FileInfo[], maxChars = 2000): string {
  const sorted = [...files].sort((a, b) => {
    const score = (f: FileInfo) => (/index|main|app|server|cli/.test(f.rel) ? 0 : 1) + (f.insertions ?? 0) * -1;
    return score(a) - score(b);
  });
  let out = "";
  for (const f of sorted) {
    // Prefer export statements, type definitions
    const lines = f.content.split("\n")
      .filter(l => /^(export|interface|type|class|function|const|enum)/.test(l))
      .slice(0, 20).join("\n");
    if (lines.length > 0) out += `\n// ${f.rel}\n${lines}`;
    if (out.length > maxChars) break;
  }
  return out;
}

// buildShortSample returns a condensed sample focused on exports and types
export function buildShortSample(files: FileInfo[], maxChars = 2000): string {
  const sorted = [...files].sort((a, b) => {
    const score = (f: FileInfo) => (/index|main|app|server|cli/.test(f.rel) ? 0 : 1) + (f.insertions ?? 0) * -1;
    return score(a) - score(b);
  });
  let out = "";
  for (const f of sorted) {
    // Prefer export statements, type definitions
    const lines = f.content.split("\n")
      .filter(l => /^(export|interface|type|class|function|const|enum)/.test(l))
      .slice(0, 20).join("\n");
    if (lines.length > 0) out += `\n// ${f.rel}\n${lines}`;
    if (out.length > maxChars) break;
  }
  return out;
}

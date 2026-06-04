import type { RepoSummary } from "./walker.js";

const NIM_BASE = "https://integrate.api.nvidia.com/v1";
const MODEL = "nvidia/nemotron-3-ultra-550b-a55b";

export async function generateReadme(
  summary: RepoSummary,
  codeSample: string,
  apiKey: string,
  style: "minimal" | "full" = "full"
): Promise<string> {
  const langList = Object.entries(summary.languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([l]) => l)
    .join(", ");

  const pkgJson = summary.packageJson;
  const deps = pkgJson?.["dependencies"] ? Object.keys(pkgJson["dependencies"] as object).slice(0, 10) : [];
  const scripts = pkgJson?.["scripts"] ? Object.keys(pkgJson["scripts"] as object) : [];

  const prompt = `You are a senior developer writing a professional GitHub README for an open-source project.

Project name: ${summary.name}
Languages: ${langList}
Total files: ${summary.files.length}
Total lines: ${summary.totalLines}
Config files found: ${summary.configFiles.join(", ") || "none"}
Entry points: ${summary.entryPoints.join(", ") || "unknown"}
NPM dependencies: ${deps.join(", ") || "none"}
NPM scripts: ${scripts.join(", ") || "none"}
Already has README: ${summary.hasReadme}

Here is a representative sample of the source code:
\`\`\`
${codeSample.slice(0, 6000)}
\`\`\`

Write a complete, professional README.md using these sections:
1. Project name as H1 heading with a one-line tagline
2. Short description (2-3 sentences) explaining what the project does and who it's for
3. Features list (5-8 bullet points, inferred from the code)
4. Installation section with the appropriate package manager commands
5. Usage section with realistic CLI/API examples
6. Configuration section if there are env vars or config options visible in the code
7. A basic Contributing section
8. License badge

${style === "full" ? "Include a Badges row after the H1 (GitHub stars, npm version, license).\nMake it look like a well-maintained open-source project.\nUse tables where appropriate." : "Keep it concise and minimal."}

Write ONLY the markdown, no explanation. Start immediately with the # heading.`;

  const resp = await fetch(`${NIM_BASE}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 3000,
    }),
  });

  if (!resp.ok) {
    const body = await resp.text().catch(() => "");
    throw new Error(`NIM API error ${resp.status}: ${body}`);
  }

  const data = await resp.json() as { choices: Array<{ message: { content: string } }> };
  return data.choices[0]?.message.content ?? "";
}

export async function* streamReadme(
  summary: RepoSummary,
  codeSample: string,
  apiKey: string
): AsyncGenerator<string> {
  const langList = Object.entries(summary.languages).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l]) => l).join(", ");
  const pkgJson = summary.packageJson;
  const deps = pkgJson?.["dependencies"] ? Object.keys(pkgJson["dependencies"] as object).slice(0, 10) : [];
  const scripts = pkgJson?.["scripts"] ? Object.keys(pkgJson["scripts"] as object) : [];

  const prompt = `You are a senior developer writing a professional GitHub README.\n\nProject: ${summary.name}\nLanguages: ${langList}\nDeps: ${deps.join(", ")}\nScripts: ${scripts.join(", ")}\n\nCode sample:\n\`\`\`\n${codeSample.slice(0, 6000)}\n\`\`\`\n\nWrite a complete professional README.md. Include: tagline, description, features, install, usage, config, contributing, license. Start immediately with the # heading.`;

  const resp = await fetch(`${NIM_BASE}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify({ model: MODEL, messages: [{ role: "user", content: prompt }], temperature: 0.3, max_tokens: 3000, stream: true }),
  });

  if (!resp.ok || !resp.body) throw new Error(`API error ${resp.status}`);

  const reader = resp.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const t = line.trim();
      if (!t || t === "data: [DONE]") continue;
      if (t.startsWith("data: ")) {
        try {
          const chunk = JSON.parse(t.slice(6)) as { choices: Array<{ delta: { content?: string } }> };
          const c = chunk.choices[0]?.delta?.content;
          if (c) yield c;
        } catch {}
      }
    }
  }
}

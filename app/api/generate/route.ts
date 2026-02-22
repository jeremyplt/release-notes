import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const owner = req.nextUrl.searchParams.get("owner") || "jeremyplt";
  const repo = req.nextUrl.searchParams.get("repo") || "shinobiapp";
  const since = req.nextUrl.searchParams.get("since") || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  try {
    const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;

    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?since=${since}&per_page=100`, { headers });
    const commits = res.ok ? await res.json() : [];

    const categories: Record<string, string[]> = {
      "Features": [],
      "Bug Fixes": [],
      "Performance": [],
      "Documentation": [],
      "CI/CD": [],
      "Other": [],
    };

    for (const c of (Array.isArray(commits) ? commits : [])) {
      const msg = c.commit?.message?.split("\n")[0] || "";
      if (msg.startsWith("feat")) categories["Features"].push(msg);
      else if (msg.startsWith("fix")) categories["Bug Fixes"].push(msg);
      else if (msg.startsWith("perf")) categories["Performance"].push(msg);
      else if (msg.startsWith("docs")) categories["Documentation"].push(msg);
      else if (msg.startsWith("ci") || msg.startsWith("chore")) categories["CI/CD"].push(msg);
      else categories["Other"].push(msg);
    }

    let markdown = `# Release Notes - ${repo}\n\n`;
    markdown += `*${new Date(since).toLocaleDateString()} - ${new Date().toLocaleDateString()}*\n\n`;

    for (const [cat, items] of Object.entries(categories)) {
      if (items.length === 0) continue;
      markdown += `## ${cat}\n\n`;
      for (const item of items) markdown += `- ${item}\n`;
      markdown += "\n";
    }

    return NextResponse.json({ markdown, totalCommits: Array.isArray(commits) ? commits.length : 0, categories });
  } catch {
    return NextResponse.json({ markdown: "", totalCommits: 0, categories: {} });
  }
}

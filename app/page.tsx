"use client";
import { useState } from "react";

export default function Home() {
  const [owner, setOwner] = useState("jeremyplt");
  const [repo, setRepo] = useState("shinobiapp");
  const [days, setDays] = useState(7);
  const [markdown, setMarkdown] = useState("");
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const res = await fetch(`/api/generate?owner=${owner}&repo=${repo}&since=${since}`);
    const data = await res.json();
    setMarkdown(data.markdown);
    setTotal(data.totalCommits);
    setLoading(false);
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">📝 Release Notes Generator</h1>

      <div className="flex gap-2 mb-6">
        <input value={owner} onChange={(e) => setOwner(e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm w-32" />
        <span className="text-gray-500 self-center">/</span>
        <input value={repo} onChange={(e) => setRepo(e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm flex-1" />
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm">
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
        <button onClick={generate} disabled={loading} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg text-sm">{loading ? "..." : "Generate"}</button>
      </div>

      {markdown && (
        <>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-400">{total} commits analyzed</span>
            <button onClick={() => { navigator.clipboard.writeText(markdown); alert("Copied!"); }} className="bg-gray-800 px-3 py-1.5 rounded-lg text-sm">📋 Copy</button>
          </div>
          <pre className="bg-gray-900 rounded-xl p-6 border border-gray-800 text-sm whitespace-pre-wrap font-mono">{markdown}</pre>
        </>
      )}
    </main>
  );
}

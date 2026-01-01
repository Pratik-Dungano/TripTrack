"use client";
import { useState } from "react";
import { API_URL } from "../../../lib/api";

export default function AnalyzeChatButton({ roomCode, onPollGenerated }:{ roomCode: string, onPollGenerated: (poll: any) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    setLoading(true); setError("");
    // 1. Call AI analysis
    const aiRes = await fetch(`${API_URL}/api/v1/ai/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomCode }),
    });
    let aiData: any = {};
    try {
      aiData = await aiRes.json();
    } catch {
      aiData = { message: "Failed to parse AI response" };
    }
    if(!aiRes.ok) { setError(aiData.message || "AI Analysis Error"); setLoading(false); return; }
    // 2. Generate poll
    const pollRes = await fetch(`${API_URL}/api/v1/poll/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomCode, aiResult: aiData.analysis }),
    });
    let pollData: any = {};
    try {
      pollData = await pollRes.json();
    } catch {
      pollData = { message: "Failed to parse poll response" };
    }
    if(pollRes.ok) {
      if (pollData.poll) {
        onPollGenerated(pollData.poll);
      }
    } else {
      setError(pollData.message || "Poll Error");
    }
    setLoading(false);
  };

  return (
    <button
      className="mt-3 bg-emerald-600 text-white font-semibold py-2 px-4 rounded hover:bg-emerald-500 disabled:bg-gray-300"
      onClick={handleAnalyze}
      disabled={loading}
    >
      {loading ? "Analyzing Chat..." : "Analyze Chat & Generate Poll"}
      {error && <span className="ml-2 text-red-500 text-xs">{error}</span>}
    </button>
  );
}


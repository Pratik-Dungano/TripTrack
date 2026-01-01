"use client";
import { useState, useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { useToast } from "../../../components/Toast";
import { SOCKET_URL } from "../../../lib/api";

let pollSocket: Socket;

export default function PollUI({ poll, userId }:{ poll:any, userId:string }) {
  const [votedIndex, setVotedIndex] = useState<number|null>(null);
  const [results, setResults] = useState(poll);
  const [loadingVote, setLoadingVote] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if(!poll) return;
    if (!pollSocket || !pollSocket.connected) {
      pollSocket = io(SOCKET_URL, {
        reconnection: true,
        reconnectionAttempts: 3,
        reconnectionDelay: 1000
      });
    }
    pollSocket.emit("join_poll", poll._id);
    pollSocket.on("poll_result", (data) => {
      setResults(data.poll);
      setLoadingVote(false); // End loading on any update
    });
    pollSocket.on("disconnect", () => {
      toast.setError("Disconnected from poll voting. Attempting to reconnect...");
    });
    pollSocket.on("connect", () => {
      toast.setSuccess("Reconnected to poll voting.");
      pollSocket.emit("join_poll", poll._id);
    });
    pollSocket.on("connect_error", () => {
      toast.setError("Poll server reconnect failed. Please check network and refresh.");
    });
    return () => { pollSocket.disconnect(); };
  }, [poll?._id]);

  const castVote = (idx: number) => {
    if (votedIndex !== null) return;
    setLoadingVote(true);
    toast.setError("");
    pollSocket.emit("cast_vote", { pollId: poll._id, optionIndex: idx, userId }, (data: any) => {
      if (data && data.status === 'error') {
        toast.setError(data.message || 'Voting error.');
        setLoadingVote(false);
      }
    });
    setVotedIndex(idx);
  };

  useEffect(() => {
    // check if already voted (backend guards double vote but for UX, disable if voted)
    if(results.votes && results.votes.some((v:any)=>v.userId===userId)) {
      setVotedIndex(results.votes.find((v:any)=>v.userId===userId).optionIndex);
    }
  }, [results, userId]);

  return (
    <div className="my-6 p-4 bg-slate-50 rounded-xl shadow">
      <h3 className="font-bold text-lg mb-2 text-gray-900">Poll: Where should we go?</h3>
      {poll.aiExplanation && <div className="mb-3 text-gray-700 text-sm leading-relaxed">{poll.aiExplanation}</div>}
      <div className="flex flex-col gap-3">
      {results.options.map((opt:any,i:number) => (
        <button
          key={i}
          onClick={() => castVote(i)}
          disabled={votedIndex!==null||loadingVote}
          className={`flex items-center justify-between px-4 py-3 rounded-lg border-2 transition-all ${
            votedIndex===i 
              ? "bg-indigo-600 text-white border-indigo-700 shadow-md" 
              : "bg-white text-gray-900 border-gray-300 hover:bg-indigo-50 hover:border-indigo-400"
          } ${votedIndex!==null && votedIndex!==i ? "opacity-75" : ""}`}
        >
          <span className="font-semibold text-base">{opt.location}</span>
          <span className={`text-sm font-medium ml-2 ${
            votedIndex===i ? "text-indigo-100" : "text-gray-700"
          }`}>
            Votes: {opt.votes}
          </span>
          {loadingVote && votedIndex===null && (
            <span className="ml-2 animate-spin text-xs text-gray-600">...</span>
          )}
        </button>
      ))}
      </div>
      {votedIndex!==null && (
        <div className="mt-5 p-4 rounded-lg bg-green-600 text-white font-semibold shadow-md">
          Thanks for voting! Live results above. Winner: {results.options.reduce((a:any,b:any)=>a.votes>b.votes?a:b).location}
        </div>
      )}
    </div>
  );
}

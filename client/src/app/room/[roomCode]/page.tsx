"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { io, Socket } from "socket.io-client";
import AnalyzeChatButton from "./AnalyzeChatButton";
import PollUI from "./PollUI";
import { useToast } from "../../../components/Toast";
import { SOCKET_URL, API_URL } from "../../../lib/api";

export default function RoomPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [poll, setPoll] = useState<any|null>(null);
  const [isHost, setIsHost] = useState(false);
  const [roomExists, setRoomExists] = useState<boolean | null>(null); // null = checking, true = exists, false = doesn't exist
  const router = useRouter();
  const params = useParams() as { roomCode: string };
  const roomCode = params.roomCode;
  const user = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("triptrack_user") || '{}') : {};
  const bottomRef = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const socketRef = useRef<Socket | null>(null);

  // Check if room exists when component mounts or roomCode changes
  useEffect(() => {
    // Reset state when roomCode changes
    setMessages([]);
    setPoll(null);
    setInput("");
    setError("");
    setRoomExists(null); // Reset to checking state

    // Load room info to check if room exists and if user is host
    const loadRoomInfo = async () => {
      try {
        const res = await fetch(`${API_URL}/api/v1/rooms/${roomCode}/info`);
        if (res.ok) {
          let data: any = {};
          try {
            data = await res.json();
          } catch {
            data = {};
          }
          setRoomExists(true);
          setIsHost(data.room?.hostId === user.id);
          
          // Load messages after confirming room exists
          const messagesRes = await fetch(`${API_URL}/api/v1/rooms/${roomCode}/messages`);
          if (messagesRes.ok) {
            let messagesData: any = {};
            try {
              messagesData = await messagesRes.json();
            } catch {
              messagesData = { messages: [] };
            }
            setMessages(messagesData.messages || []);
          }
        } else if (res.status === 404) {
          // Room doesn't exist (was deleted)
          setRoomExists(false);
          toast.setError("This room no longer exists. It may have been deleted.");
          setTimeout(() => {
            router.push("/dashboard");
          }, 2000); // Redirect after 2 seconds
          return; // Exit early, don't set up socket
        } else {
          setRoomExists(false);
          toast.setError("Failed to load room information.");
          return;
        }
      } catch (err) {
        console.error("Failed to load room info:", err);
        setRoomExists(false);
        toast.setError("Failed to connect to server.");
        return;
      }

      // Only set up socket if room exists
      // Initialize or reuse socket
      if (!socketRef.current || !socketRef.current.connected) {
        socketRef.current = io(SOCKET_URL, {
          reconnection: true,
          reconnectionAttempts: 3,
          reconnectionDelay: 1000
        });
      }

      const socket = socketRef.current;
      if (!socket) return;

      // Clean up previous event listeners by removing all
      socket.removeAllListeners("receive_message");
      socket.removeAllListeners("disconnect");
      socket.removeAllListeners("connect");
      socket.removeAllListeners("connect_error");

      // Join the new room
      socket.emit("join_room", { roomCode, userId: user.id });

      // Set up event listeners
      const handleReceiveMessage = (msg: any) => {
        setMessages((msgs) => [...msgs, msg]);
      };

      const handleDisconnect = () => {
        toast.setError("Lost connection to chat room. Attempting to reconnect...");
      };

      const handleConnect = () => {
        toast.setSuccess("Reconnected to chat room.");
        if (socketRef.current) {
          socketRef.current.emit("join_room", { roomCode, userId: user.id });
        }
      };

      const handleConnectError = () => {
        toast.setError("Unable to reconnect. Please check your internet and refresh.");
      };

      socket.on("receive_message", handleReceiveMessage);
      socket.on("disconnect", handleDisconnect);
      socket.on("connect", handleConnect);
      socket.on("connect_error", handleConnectError);
    };

    loadRoomInfo();

    // Cleanup function
    return () => {
      if (socketRef.current) {
        socketRef.current.removeAllListeners("receive_message");
        socketRef.current.removeAllListeners("disconnect");
        socketRef.current.removeAllListeners("connect");
        socketRef.current.removeAllListeners("connect_error");
      }
    };
  }, [roomCode, user.id]);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && socketRef.current) {
      try {
        socketRef.current.emit("send_message", { roomCode, senderId: user.id, text: input });
        setInput("");
      } catch (err: any) {
        toast.setError("Message failed to send.");
      }
    }
  };

  const handleTerminateRoom = async () => {
    if (!confirm(`Are you sure you want to terminate room ${roomCode}? This will delete all messages, polls, and data. This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/v1/rooms/${roomCode}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      let data: any = {};
      try {
        data = await res.json();
      } catch {
        data = { message: "Failed to parse response" };
      }
      if (res.ok) {
        toast.setSuccess("Room terminated successfully.");
        router.push("/dashboard");
      } else {
        toast.setError(data.message || "Failed to terminate room");
      }
    } catch (err) {
      toast.setError("Failed to terminate room");
    }
  };

  // Show loading or error state if room doesn't exist
  if (roomExists === false) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-teal-50 to-indigo-100">
        <div className="bg-white shadow-lg rounded-xl p-8 max-w-md text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">Room Not Found</h2>
          <p className="text-gray-600 mb-4">This room no longer exists. It may have been deleted.</p>
          <p className="text-sm text-gray-500 mb-6">Redirecting to dashboard...</p>
          <button 
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-500"
            onClick={() => router.push("/dashboard")}
          >
            Go to Dashboard
          </button>
        </div>
      </main>
    );
  }

  // Show loading state while checking if room exists
  if (roomExists === null) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-teal-50 to-indigo-100">
        <div className="bg-white shadow-lg rounded-xl p-8 max-w-md text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading room...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center bg-gradient-to-b from-teal-50 to-indigo-100">
      <div className="bg-white shadow-lg rounded-xl mt-7 mb-2 p-4 w-full max-w-2xl flex flex-col min-h-[70vh]">
        <div className="flex items-center gap-4 border-b pb-2">
          <div className="text-indigo-800 font-bold">Room: {roomCode}</div>
          <div className="ml-auto flex items-center gap-2">
            {isHost && (
              <button 
                className="text-xs text-red-600 border border-red-300 px-2 py-1 rounded hover:bg-red-50 transition-all"
                onClick={handleTerminateRoom}
                title="Terminate this room (Host only)"
              >
                Terminate Room
              </button>
            )}
            <button className="text-xs text-gray-400 border px-2 py-1 rounded hover:bg-gray-100" onClick={() => router.push("/dashboard")}>Dashboard</button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto my-3 px-2 space-y-2">
          {messages.map((msg, i) => (
            <div key={`${msg.timestamp || i}-${msg.senderId}-${i}`} className={`flex flex-col ${msg.senderId === user.id ? "items-end" : "items-start"}`}>
              {!msg.isSystem && msg.senderName && (
                <span className={`text-xs mb-1 px-2 ${msg.senderId === user.id ? "text-indigo-600" : "text-gray-600"}`}>
                  {msg.senderName}
                </span>
              )}
              <div className={`px-4 py-2 rounded-lg max-w-xs shadow ${
                msg.isSystem 
                  ? "bg-gray-100 text-gray-600 text-center text-sm italic" 
                  : msg.senderId === user.id 
                    ? "bg-indigo-600 text-white" 
                    : "bg-gray-200 text-black"
              }`}>
                <div className="break-words">{msg.text}</div>
              </div>
            </div>
          ))}
          <div ref={bottomRef}></div>
        </div>
        <form onSubmit={handleSend} className="flex gap-2 mt-auto">
          <input
            className="border flex-1 rounded px-3 py-2 text-gray-900 bg-gray-50 placeholder-gray-400 focus:outline-none focus:ring focus:border-blue-400"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Say something…"
            autoFocus
          />
          <button className="bg-indigo-600 text-white rounded px-4 py-2 font-semibold hover:bg-indigo-500">Send</button>
        </form>
        {error && <div className="text-red-500 text-sm mt-1">{error}</div>}
        <AnalyzeChatButton roomCode={roomCode} onPollGenerated={setPoll} />
        {poll && <PollUI poll={poll} userId={user.id} />}
      </div>
    </main>
  );
}

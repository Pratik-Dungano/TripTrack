"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";

export default function Dashboard() {
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [myRooms, setMyRooms] = useState<any[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [user, setUser] = useState<any>({});
  const router = useRouter();

  // Load user from localStorage only on client side to avoid hydration mismatch
  useEffect(() => {
    const userData = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("triptrack_user") || '{}') : {};
    setUser(userData);
  }, []);

  useEffect(() => {
    const loadMyRooms = async () => {
      if (!user?.id) return;
      try {
        setLoadingRooms(true);
        const res = await fetch(`${API_URL}/api/v1/rooms/my/${user.id}`);
        if (res.ok) {
          const data = await res.json();
          setMyRooms(data.rooms || []);
        }
      } catch (err) {
        console.error("Failed to load rooms:", err);
      } finally {
        setLoadingRooms(false);
      }
    };
    loadMyRooms();
  }, [user?.id]);

  async function handleCreateRoom() {
    if (!user?.id) return;
    setError("");
    const res = await fetch(`${API_URL}/api/v1/rooms/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hostId: user.id }),
    });
    let data: any = {};
    try {
      data = await res.json();
    } catch {
      data = { message: "Failed to parse response" };
    }
    if(res.ok) {
      // Refresh rooms list
      const roomsRes = await fetch(`${API_URL}/api/v1/rooms/my/${user.id}`);
      if (roomsRes.ok) {
        let roomsData: any = {};
        try {
          roomsData = await roomsRes.json();
        } catch {
          roomsData = { rooms: [] };
        }
        setMyRooms(roomsData.rooms || []);
      }
      if (data.room?.roomCode) {
        router.push(`/room/${data.room.roomCode}`);
      }
    } else {
      setError(data.message || "Could not create room");
    }
  }

  async function handleJoinMyRoom(roomCode: string) {
    if (!user?.id) return;
    setError("");
    const res = await fetch(`${API_URL}/api/v1/rooms/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, roomCode }),
    });
    let data: any = {};
    try {
      data = await res.json();
    } catch {
      data = { message: "Failed to parse response" };
    }
    if(res.ok) {
      router.push(`/room/${roomCode}`);
    } else {
      setError(data.message || "Could not join room");
    }
  }

  async function handleDeleteRoom(roomCode: string, e: React.MouseEvent) {
    e.stopPropagation(); // Prevent triggering the join action
    if (!user?.id) return;
    if (!confirm(`Are you sure you want to delete room ${roomCode}? This action cannot be undone.`)) {
      return;
    }
    
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/v1/rooms/${roomCode}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if(res.ok) {
        // Refresh rooms list
        const roomsRes = await fetch(`${API_URL}/api/v1/rooms/my/${user.id}`);
        if (roomsRes.ok) {
          const roomsData = await roomsRes.json();
          setMyRooms(roomsData.rooms || []);
        }
      } else {
        setError(data.message || "Could not delete room");
      }
    } catch (err) {
      setError("Failed to delete room");
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined 
    });
  };

  async function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!user?.id) return;
    setError("");
    const res = await fetch(`${API_URL}/api/v1/rooms/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: user.id, roomCode }),
    });
    let data: any = {};
    try {
      data = await res.json();
    } catch {
      data = { message: "Failed to parse response" };
    }
    if(res.ok) {
      if (data.room?.roomCode) {
        router.push(`/room/${data.room.roomCode}`);
      }
    } else {
      setError(data.message || "Could not join room");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-purple-50 to-indigo-100 py-8">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md flex flex-col gap-5">
        <h2 className="text-2xl font-bold text-indigo-700 mb-2">Hi, {user?.name || "User"}!</h2>
        <button className="bg-indigo-600 text-white w-full py-2 rounded-lg font-semibold hover:bg-indigo-500" onClick={handleCreateRoom}>
          Create New Room
        </button>
        
        {/* My Created Rooms */}
        <div className="mt-4 border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">My Created Rooms</h3>
          {loadingRooms ? (
            <div className="text-center text-gray-500 text-sm py-4">Loading rooms...</div>
          ) : myRooms.length === 0 ? (
            <div className="text-center text-gray-500 text-sm py-4">No rooms created yet. Create your first room above!</div>
          ) : (
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
              {myRooms.map((room) => (
                <div
                  key={room._id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-indigo-50 hover:border-indigo-300 transition-all"
                >
                  <button
                    onClick={() => handleJoinMyRoom(room.roomCode)}
                    className="flex-1 flex items-center justify-between text-left"
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-900">Room: {room.roomCode}</span>
                      <span className="text-xs text-gray-500">
                        {room.memberCount} {room.memberCount === 1 ? 'member' : 'members'} • {formatDate(room.createdAt)}
                      </span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ml-2 ${
                      room.status === 'finished' 
                        ? 'bg-gray-200 text-gray-600' 
                        : room.status === 'polling'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {room.status}
                    </span>
                  </button>
                  <button
                    onClick={(e) => handleDeleteRoom(room.roomCode, e)}
                    className="ml-2 p-2 text-red-600 hover:bg-red-50 rounded transition-all"
                    title="Delete room"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleJoinRoom} className="flex flex-col gap-3 mt-4 border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Join Room by Code</h3>
          <input
            type="text"
            className="border rounded px-3 py-2 text-gray-900 placeholder-gray-400 bg-gray-50 focus:outline-none focus:ring focus:border-blue-400"
            value={roomCode}
            onChange={e => setRoomCode(e.target.value.toUpperCase())}
            placeholder="Enter Room Code"
            maxLength={6}
            required
          />
          <button className="border border-indigo-600 text-indigo-600 w-full py-2 rounded-lg font-semibold hover:bg-indigo-100">
            Join Room
          </button>
        </form>
        {error && <div className="text-red-500 text-sm text-center">{error}</div>}
      </div>
    </main>
  );
}


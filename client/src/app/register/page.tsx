"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const [showPw, setShowPw] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`${API_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    let data: any = {};
    try { 
      data = await res.json(); 
    } catch { 
      data = { message: await res.text() }; 
    }
    if(res.ok){
      if (data.token && data.user) {
        localStorage.setItem("triptrack_token", data.token);
        localStorage.setItem("triptrack_user", JSON.stringify(data.user));
        router.push("/dashboard");
      }
    } else {
      setError(data.message || "Registration failed");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100">
      <form className="bg-white p-8 rounded-lg shadow-lg min-w-[320px] w-full max-w-md flex flex-col gap-4" onSubmit={handleRegister}>
        <h2 className="text-xl font-bold text-indigo-700">Register</h2>
        {error && (<div className="text-red-500 text-sm whitespace-pre-wrap break-words">{error}</div>)}
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring focus:border-blue-400 text-gray-900 placeholder-gray-400 bg-gray-50"
          type="text"
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring focus:border-blue-400 text-gray-900 placeholder-gray-400 bg-gray-50"
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <div className="relative">
          <input
            className="border rounded px-3 py-2 pr-10 focus:outline-none focus:ring focus:border-blue-400 text-gray-900 placeholder-gray-400 bg-gray-50 w-full"
            type={showPw ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button type="button" onClick={()=>setShowPw(v=>!v)} className="absolute right-2 top-2 text-xs text-gray-500" tabIndex={-1}>{showPw ? "Hide" : "Show"}</button>
        </div>
        <button className="bg-indigo-600 text-white py-2 rounded hover:bg-indigo-500 font-semibold focus:outline-none focus:ring focus:ring-indigo-300">Register</button>
      </form>
    </main>
  );
}

"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "../../lib/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    let data: any = {};
    try {
      data = await res.json();
    } catch {
      data = { message: "Failed to parse response" };
    }
    if(res.ok){
      if (data.token && data.user) {
        localStorage.setItem("triptrack_token", data.token);
        localStorage.setItem("triptrack_user", JSON.stringify(data.user));
        router.push("/dashboard");
      }
    } else {
      setError(data.message || "Login failed");
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-indigo-100">
      <form className="bg-white p-8 rounded-lg shadow-lg min-w-[320px] flex flex-col gap-4" onSubmit={handleLogin}>
        <h2 className="text-xl font-bold text-indigo-700">Login</h2>
        {error && (<div className="text-red-500 text-sm">{error}</div>)}
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring focus:border-blue-400 text-gray-900 placeholder-gray-400 bg-gray-50"
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring focus:border-blue-400 text-gray-900 placeholder-gray-400 bg-gray-50"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button className="bg-indigo-600 text-white py-2 rounded hover:bg-indigo-500 font-semibold">Login</button>
      </form>
    </main>
  );
}


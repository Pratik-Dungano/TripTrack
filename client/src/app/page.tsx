import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-b from-blue-50 to-indigo-100">
      <div className="bg-white rounded-xl shadow-xl p-10 max-w-lg text-center">
        <h1 className="text-4xl font-bold mb-6 text-indigo-700">TripTrack 🚀</h1>
        <p className="mb-4 text-gray-600">AI-powered group travel decision making.<br/>Chat, analyze, vote - never argue again!</p>
        <div className="flex flex-col gap-2 mt-7">
          <Link href="/login" className="bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-500 transition">Login</Link>
          <Link href="/register" className="border border-indigo-600 py-2 rounded-lg font-semibold text-indigo-600 hover:bg-indigo-100 transition">Register</Link>
        </div>
      </div>
    </main>
  );
}

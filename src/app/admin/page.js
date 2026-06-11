"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage("Processing...");

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) setMessage(error.message);
      else setMessage("Success! Check your email to confirm (or if email confirmation is off, just log in).");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMessage(error.message);
      else {
        setMessage("Logged in successfully!");
        router.push("/admin/dashboard");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1e1e1e] text-white">
      <div className="bg-[#2a2a2a] p-8 rounded-lg shadow-xl w-full max-w-md border border-gray-700">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Logo" className="w-16 h-16 mx-auto mb-4 opacity-80" />
          <h1 className="text-2xl font-semibold tracking-wider font-['Cinzel'] text-[#D4AF37]">
            Control Room
          </h1>
          <p className="text-gray-400 text-sm mt-2 font-['Inter']">Secure Agency Access</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6 font-['Inter']">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#1e1e1e] border border-gray-600 rounded-md text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#1e1e1e] border border-gray-600 rounded-md text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
              required
            />
          </div>

          {message && <p className="text-sm text-center text-blue-400">{message}</p>}

          <button
            type="submit"
            className="w-full bg-[#D4AF37] text-black font-semibold py-3 px-4 rounded-md hover:bg-[#FFDF73] transition-colors"
          >
            {isSignUp ? "Create Admin Account" : "Secure Login"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            {isSignUp ? "Already have an account? Log in" : "Need an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}

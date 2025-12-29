"use client";
import { useState } from "react";
import axios from "axios";
import Logo from "@/components/Logo";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await axios.post("/api/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      window.location.href = "/dashboard/mode";
    } catch (error: any) {
      setError(error.response?.data?.error || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-main blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-second blur-[100px]"></div>
      </div>

      <div className="w-full max-w-4xl p-8 md:p-12 bg-gray rounded-3xl shadow-2xl border border-white/5 relative z-10 mx-4 flex flex-col justify-center items-center">
        <div className="w-full max-w-md space-y-8">
          <div className="flex justify-center mb-8">
            <Logo />
          </div>

          <div className="text-center">
            <h1 className="text-4xl font-nunito font-black text-white mb-2">Bienvenue</h1>
            <p className="text-white/60 font-merriweather text-sm">Connectez-vous à votre espace DronIA</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                  placeholder="votre@email.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="password">
                  Mot de passe
                </label>
                <input
                  id="password"
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                  placeholder="••••••••"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-main hover:bg-second text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:-translate-y-1 flex justify-center items-center shadow-lg shadow-main/20"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          <div className="text-center text-sm text-white/50">
            Pas encore de compte ?{" "}
            <Link href="/register" className="text-main hover:text-second font-bold transition-colors">
              S'inscrire
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

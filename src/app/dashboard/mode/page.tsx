"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ModeSelection() {
    const router = useRouter();
    const [hoveredMode, setHoveredMode] = useState<string | null>(null);

    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center animate-fade-in p-4">
            {/* Header */}
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-nunito font-black text-white mb-4">
                    Choisissez votre <span className="text-main">méthode d'analyse</span>
                </h1>
                <p className="text-white/60 text-lg max-w-xl mx-auto">
                    Sélectionnez le mode qui correspond à votre situation pour commencer l'analyse de vos cultures.
                </p>
            </div>

            {/* Mode Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 max-w-5xl w-full">

                {/* Drone Mode Card */}
                <button
                    onClick={() => router.push("/dashboard/drone")}
                    onMouseEnter={() => setHoveredMode("drone")}
                    onMouseLeave={() => setHoveredMode(null)}
                    className={`group relative bg-gray rounded-2xl border-2 transition-all duration-300 p-8 lg:p-10 text-left overflow-hidden
            ${hoveredMode === "drone" ? "border-main shadow-2xl shadow-main/20 scale-[1.02]" : "border-white/10 hover:border-white/30"}`}
                >
                    {/* Background Glow */}
                    <div className="absolute -top-20 -right-20 w-60 h-60 bg-main/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    {/* Icon */}
                    <div className={`w-20 h-20 lg:w-24 lg:h-24 rounded-2xl flex items-center justify-center mb-6 transition-all
            ${hoveredMode === "drone" ? "bg-main" : "bg-main/20"}`}>
                        <svg className={`w-10 h-10 lg:w-12 lg:h-12 ${hoveredMode === "drone" ? "text-white" : "text-main"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                        </svg>
                    </div>

                    {/* Content */}
                    <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3 flex items-center gap-3">
                        🛩️ Surveillance Drone
                        <span className="text-xs bg-green-500/20 text-green-500 px-2 py-1 rounded-full font-normal">TEMPS RÉEL</span>
                    </h2>

                    <p className="text-white/60 text-base lg:text-lg mb-6">
                        Analyse automatique en temps réel via le flux vidéo de votre drone. Détection continue des maladies et ravageurs.
                    </p>

                    {/* Features */}
                    <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-main/20 flex items-center justify-center text-main text-xs">✓</span>
                            Flux vidéo en direct
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-main/20 flex items-center justify-center text-main text-xs">✓</span>
                            Détection automatique IA
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-main/20 flex items-center justify-center text-main text-xs">✓</span>
                            Alertes instantanées
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-main/20 flex items-center justify-center text-main text-xs">✓</span>
                            Cartographie des foyers
                        </li>
                    </ul>

                    {/* CTA */}
                    <div className={`flex items-center gap-2 font-bold transition-colors ${hoveredMode === "drone" ? "text-main" : "text-white/50"}`}>
                        Démarrer la surveillance
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                        </svg>
                    </div>
                </button>

                {/* Smartphone Mode Card */}
                <button
                    onClick={() => router.push("/dashboard/upload")}
                    onMouseEnter={() => setHoveredMode("smartphone")}
                    onMouseLeave={() => setHoveredMode(null)}
                    className={`group relative bg-gray rounded-2xl border-2 transition-all duration-300 p-8 lg:p-10 text-left overflow-hidden
            ${hoveredMode === "smartphone" ? "border-blue-500 shadow-2xl shadow-blue-500/20 scale-[1.02]" : "border-white/10 hover:border-white/30"}`}
                >
                    {/* Background Glow */}
                    <div className="absolute -top-20 -right-20 w-60 h-60 bg-blue-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

                    {/* Icon */}
                    <div className={`w-20 h-20 lg:w-24 lg:h-24 rounded-2xl flex items-center justify-center mb-6 transition-all
            ${hoveredMode === "smartphone" ? "bg-blue-500" : "bg-blue-500/20"}`}>
                        <svg className={`w-10 h-10 lg:w-12 lg:h-12 ${hoveredMode === "smartphone" ? "text-white" : "text-blue-500"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                        </svg>
                    </div>

                    {/* Content */}
                    <h2 className="text-2xl lg:text-3xl font-bold text-white mb-3 flex items-center gap-3">
                        📱 Upload Smartphone
                        <span className="text-xs bg-blue-500/20 text-blue-500 px-2 py-1 rounded-full font-normal">SIMPLE</span>
                    </h2>

                    <p className="text-white/60 text-base lg:text-lg mb-6">
                        Prenez une photo de vos cultures avec votre smartphone et uploadez-la pour une analyse détaillée.
                    </p>

                    {/* Features */}
                    <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 text-xs">✓</span>
                            Upload photo simple
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 text-xs">✓</span>
                            Analyse IA détaillée
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 text-xs">✓</span>
                            Rapport de diagnostic
                        </li>
                        <li className="flex items-center gap-3 text-white/80">
                            <span className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 text-xs">✓</span>
                            Recommandations traitement
                        </li>
                    </ul>

                    {/* CTA */}
                    <div className={`flex items-center gap-2 font-bold transition-colors ${hoveredMode === "smartphone" ? "text-blue-500" : "text-white/50"}`}>
                        Uploader une image
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                        </svg>
                    </div>
                </button>
            </div>

            {/* Footer Note */}
            <p className="text-white/30 text-sm mt-12 text-center max-w-lg">
                💡 <strong>Conseil:</strong> Utilisez le mode Drone pour une surveillance continue de grandes parcelles,
                et le mode Smartphone pour des diagnostics ponctuels sur des plants spécifiques.
            </p>
        </div>
    );
}

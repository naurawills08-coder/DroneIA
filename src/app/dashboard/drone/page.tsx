"use client";
import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

// Dynamic imports for client components
const LiveFeed = dynamic(() => import("@/components/drone/LiveFeed"), { ssr: false });
const DroneStatus = dynamic(() => import("@/components/drone/DroneStatus"), { ssr: false });
const DetectionHistory = dynamic(() => import("@/components/drone/DetectionHistory"), { ssr: false });
const FieldMap = dynamic(() => import("@/components/drone/FieldMap"), { ssr: false });
const DetectionAlert = dynamic(() => import("@/components/drone/DetectionAlert"), { ssr: false });

interface Detection {
    id: string;
    disease: string;
    confidence: number;
    x: number;
    y: number;
    width: number;
    height: number;
    timestamp: Date;
}

export default function DroneDashboard() {
    const [isFlying, setIsFlying] = useState(true);
    const [detections, setDetections] = useState<Detection[]>([]);
    const [latestAlert, setLatestAlert] = useState<Detection | null>(null);
    const [dronePosition, setDronePosition] = useState({ x: 50, y: 50 });
    const [showSettings, setShowSettings] = useState(false);
    const liveFeedContainerRef = useRef<HTMLDivElement>(null);

    // Handle new detection from LiveFeed
    const handleDetection = useCallback((detection: Detection) => {
        setDetections(prev => [...prev, detection]);
        setLatestAlert(detection);
        // Play alert sound (optional)
        // new Audio('/alert.mp3').play();
    }, []);

    // Dismiss alert
    const dismissAlert = useCallback(() => {
        setLatestAlert(null);
    }, []);

    // Fullscreen functionality
    const handleFullscreen = useCallback(async () => {
        if (!liveFeedContainerRef.current) return;
        
        try {
            if (!document.fullscreenElement) {
                await liveFeedContainerRef.current.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("Erreur plein écran:", error);
        }
    }, []);

    // Stats
    const totalDetections = detections.length;
    const criticalCount = detections.filter(d => d.confidence >= 90).length;
    const healthyParcels = 4 - Math.min(detections.length, 4);

    return (
        <div className="max-w-[1800px] mx-auto animate-fade-in p-4 lg:p-6">
            {/* Real-time Alert Toast */}
            <DetectionAlert detection={latestAlert} onDismiss={dismissAlert} />

            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl lg:text-3xl xl:text-4xl font-nunito font-black text-white flex items-center gap-3">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
                        Surveillance <span className="text-main">Drone</span>
                    </h1>
                    <p className="text-white/50 text-sm lg:text-base">
                        Analyse temps réel • {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => setIsFlying(!isFlying)}
                        className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-all ${isFlying
                            ? 'bg-red-500/20 text-red-500 border border-red-500/30 hover:bg-red-500/30'
                            : 'bg-green-500/20 text-green-500 border border-green-500/30 hover:bg-green-500/30'
                            }`}
                    >
                        {isFlying ? (
                            <>
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                Arrêter
                            </>
                        ) : (
                            <>
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                Démarrer
                            </>
                        )}
                    </button>
                    <Link
                        href="/dashboard/mode"
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Changer de mode
                    </Link>
                </div>
            </div>

            {/* Quick Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                <div className="bg-gray rounded-xl border border-white/5 p-4 flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <div>
                        <span className="text-2xl font-black text-green-500">{healthyParcels}</span>
                        <p className="text-white/50 text-xs">Parcelles saines</p>
                    </div>
                </div>

                <div className="bg-gray rounded-xl border border-white/5 p-4 flex items-center gap-3">
                    <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div>
                        <span className="text-2xl font-black text-red-500">{totalDetections}</span>
                        <p className="text-white/50 text-xs">Détections</p>
                    </div>
                </div>

                <div className="bg-gray rounded-xl border border-white/5 p-4 flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <div>
                        <span className="text-2xl font-black text-orange-500">{criticalCount}</span>
                        <p className="text-white/50 text-xs">Alertes critiques</p>
                    </div>
                </div>

                <div className="bg-gray rounded-xl border border-white/5 p-4 flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isFlying ? 'bg-main/20' : 'bg-white/10'}`}>
                        <svg className={`w-6 h-6 ${isFlying ? 'text-main' : 'text-white/50'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </div>
                    <div>
                        <span className={`text-lg font-bold ${isFlying ? 'text-main' : 'text-white/50'}`}>
                            {isFlying ? 'En vol' : 'Arrêté'}
                        </span>
                        <p className="text-white/50 text-xs">Statut drone</p>
                    </div>
                </div>
            </div>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">

                {/* Left Column: Live Feed + Detection History */}
                <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                    {/* Live Feed */}
                    <div className="bg-gray rounded-xl border border-white/5 p-4" ref={liveFeedContainerRef}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                📹 Flux Vidéo en Direct
                                {isFlying && <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded animate-pulse">LIVE</span>}
                            </h2>
                            <div className="flex gap-2">
                                <button 
                                    onClick={handleFullscreen}
                                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                                    title="Plein écran"
                                >
                                    <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                    </svg>
                                </button>
                                <button 
                                    onClick={() => setShowSettings(!showSettings)}
                                    className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
                                    title="Réglages"
                                >
                                    <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        {showSettings && (
                            <div className="mb-4 p-4 bg-black/30 rounded-lg border border-white/10">
                                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    Réglages du flux vidéo
                                </h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Qualité vidéo</span>
                                        <select className="bg-white/10 border border-white/20 rounded px-3 py-1 text-white">
                                            <option>HD (720p)</option>
                                            <option>Full HD (1080p)</option>
                                            <option>4K (2160p)</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Mode d'affichage</span>
                                        <select className="bg-white/10 border border-white/20 rounded px-3 py-1 text-white">
                                            <option>NDVI</option>
                                            <option>RGB</option>
                                            <option>Thermique</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-white/70">Détection automatique</span>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main"></div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}
                        <LiveFeed onDetection={handleDetection} isActive={isFlying} />
                    </div>

                    {/* Detection History - Under Live Feed */}
                    <DetectionHistory detections={detections} />
                </div>

                {/* Right Sidebar: Drone Status + Field Map */}
                <div className="lg:col-span-5 xl:col-span-4 space-y-4">
                    {/* Drone Status */}
                    <DroneStatus isConnected={true} isFlying={isFlying} />

                    {/* Field Map */}
                    <div id="field-map" className="transition-all duration-300">
                        <FieldMap detections={detections} dronePosition={dronePosition} />
                    </div>
                </div>
            </div>

            {/* Footer Info */}
            <div className="mt-6 text-center">
                <p className="text-white/30 text-xs">
                    🔬 Détection IA incluant maladies fongiques, bactériennes et ravageurs microscopiques •
                    Modèle DronIA v2.1 • Résolution 2.4 cm/px
                </p>
            </div>
        </div>
    );
}

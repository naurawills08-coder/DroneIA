"use client";
import { useState, useEffect } from "react";

interface Detection {
    id: string;
    disease: string;
    confidence: number;
    x: number;
    y: number;
}

interface FieldMapProps {
    detections: Detection[];
    dronePosition: { x: number; y: number };
}

export default function FieldMap({ detections, dronePosition }: FieldMapProps) {
    const [animatedDrone, setAnimatedDrone] = useState({ x: 50, y: 50 });

    // Animate drone movement
    useEffect(() => {
        const interval = setInterval(() => {
            setAnimatedDrone({
                x: 20 + Math.random() * 60,
                y: 20 + Math.random() * 60
            });
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    // Grid cells representing parcels
    const parcels = [
        { id: 1, name: "Parcelle Nord", status: "healthy" },
        { id: 2, name: "Parcelle Est", status: "warning" },
        { id: 3, name: "Parcelle Sud", status: "healthy" },
        { id: 4, name: "Parcelle Ouest", status: "critical" },
    ];

    return (
        <div className="bg-gray rounded-xl border border-white/5 p-4">
            <h3 className="text-sm font-bold text-white/70 mb-4 uppercase tracking-wider flex items-center gap-2">
                🗺️ Carte du Terrain
            </h3>

            {/* Map Container */}
            <div className="relative aspect-square bg-[#0a0f0a] rounded-lg overflow-hidden border border-white/10">
                {/* Grid Pattern */}
                <div className="absolute inset-0 opacity-30" style={{
                    backgroundImage: `
            linear-gradient(rgba(34,197,94,0.2) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,197,94,0.2) 1px, transparent 1px)
          `,
                    backgroundSize: '25% 25%'
                }} />

                {/* Parcels */}
                <div className="absolute inset-4 grid grid-cols-2 grid-rows-2 gap-2">
                    {parcels.map(parcel => {
                        const hasDetection = detections.some(d => {
                            const px = parcel.id <= 2 ? (parcel.id === 1 ? 25 : 75) : (parcel.id === 3 ? 25 : 75);
                            const py = parcel.id <= 2 ? 25 : 75;
                            return Math.abs(d.x - px) < 30 && Math.abs(d.y - py) < 30;
                        });

                        return (
                            <div
                                key={parcel.id}
                                className={`rounded-lg border-2 transition-all flex flex-col items-center justify-center
                  ${hasDetection ? 'border-red-500 bg-red-500/20' : 'border-green-500/30 bg-green-500/10'}`}
                            >
                                <span className="text-[10px] text-white/70">{parcel.name}</span>
                                {hasDetection && (
                                    <span className="text-red-500 text-lg animate-pulse">⚠️</span>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Detection Markers */}
                {detections.slice(-5).map(det => (
                    <div
                        key={det.id}
                        className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2"
                        style={{ left: `${det.x}%`, top: `${det.y}%` }}
                    >
                        <div className="w-full h-full bg-red-500 rounded-full animate-ping absolute" />
                        <div className="w-full h-full bg-red-500 rounded-full relative flex items-center justify-center">
                            <span className="text-[8px] text-white font-bold">!</span>
                        </div>
                    </div>
                ))}

                {/* Drone Icon */}
                <div
                    className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 transition-all duration-[3000ms] ease-in-out z-10"
                    style={{ left: `${animatedDrone.x}%`, top: `${animatedDrone.y}%` }}
                >
                    <div className="relative">
                        {/* Drone glow */}
                        <div className="absolute inset-0 bg-main rounded-full blur-md opacity-50" />
                        {/* Drone icon */}
                        <svg className="w-8 h-8 text-main drop-shadow-lg" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
                        </svg>
                    </div>
                </div>

                {/* Compass */}
                <div className="absolute top-2 right-2 w-10 h-10 rounded-full bg-black/50 border border-white/20 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">N</span>
                </div>

                {/* Scale */}
                <div className="absolute bottom-2 left-2 flex items-center gap-1">
                    <div className="w-8 h-0.5 bg-white/50" />
                    <span className="text-white/50 text-[8px]">100m</span>
                </div>
            </div>

            {/* Legend */}
            <div className="flex justify-center gap-4 mt-4 text-xs">
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-green-500/30 rounded border border-green-500/50" />
                    <span className="text-white/50">Sain</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-red-500 rounded-full" />
                    <span className="text-white/50">Détection</span>
                </div>
                <div className="flex items-center gap-1">
                    <svg className="w-3 h-3 text-main" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71L12 2z" />
                    </svg>
                    <span className="text-white/50">Drone</span>
                </div>
            </div>
        </div>
    );
}

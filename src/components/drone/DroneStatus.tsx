"use client";

interface DroneStatusProps {
    isConnected: boolean;
    isFlying: boolean;
}

export default function DroneStatus({ isConnected, isFlying }: DroneStatusProps) {
    // Simulated telemetry
    const battery = 78;
    const altitude = 45;
    const speed = 12;
    const gpsLat = 46.2276;
    const gpsLng = 2.2137;

    return (
        <div className="bg-gray rounded-xl border border-white/5 p-4">
            <h3 className="text-sm font-bold text-white/70 mb-4 uppercase tracking-wider flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></span>
                Statut Drone
            </h3>

            <div className="space-y-4">
                {/* Connection Status */}
                <div className="flex justify-between items-center">
                    <span className="text-white/50 text-sm">Connexion</span>
                    <span className={`text-sm font-bold ${isConnected ? 'text-green-500' : 'text-red-500'}`}>
                        {isConnected ? '● Connecté' : '○ Déconnecté'}
                    </span>
                </div>

                {/* Flight Status */}
                <div className="flex justify-between items-center">
                    <span className="text-white/50 text-sm">Vol</span>
                    <span className={`text-sm font-bold ${isFlying ? 'text-main' : 'text-white/50'}`}>
                        {isFlying ? '🛩️ En vol' : '🛬 Au sol'}
                    </span>
                </div>

                {/* Battery */}
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-white/50 text-sm">Batterie</span>
                        <span className={`text-sm font-bold ${battery > 50 ? 'text-green-500' : battery > 20 ? 'text-yellow-500' : 'text-red-500'}`}>
                            {battery}%
                        </span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                            className={`h-2 rounded-full transition-all ${battery > 50 ? 'bg-green-500' : battery > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${battery}%` }}
                        />
                    </div>
                </div>

                {/* Altitude */}
                <div className="flex justify-between items-center">
                    <span className="text-white/50 text-sm">Altitude</span>
                    <span className="text-white font-bold text-sm">{altitude}m</span>
                </div>

                {/* Speed */}
                <div className="flex justify-between items-center">
                    <span className="text-white/50 text-sm">Vitesse</span>
                    <span className="text-white font-bold text-sm">{speed} km/h</span>
                </div>

                {/* GPS */}
                <div className="bg-black/20 p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                        <svg className="w-4 h-4 text-main" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-white/50 text-xs">GPS</span>
                    </div>
                    <div className="text-white text-xs font-mono">
                        {gpsLat.toFixed(4)}°N, {gpsLng.toFixed(4)}°E
                    </div>
                </div>

                {/* Signal Quality - Radio Control Signal */}
                <div>
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-white/50 text-sm flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                            </svg>
                            Signal Radio
                        </span>
                        <span className="text-green-500 text-xs font-bold">Excellent</span>
                    </div>
                    <div className="flex gap-0.5 items-end">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div
                                key={i}
                                className={`w-1.5 rounded-sm transition-all ${i <= 4 ? 'bg-green-500' : 'bg-white/20'}`}
                                style={{ height: `${i * 4}px` }}
                            />
                        ))}
                    </div>
                    <p className="text-white/30 text-[10px] mt-1">Connexion drone ↔ contrôleur</p>
                </div>
            </div>
        </div>
    );
}

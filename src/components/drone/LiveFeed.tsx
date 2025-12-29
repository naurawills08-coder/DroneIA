"use client";
import { useState, useEffect, useRef, useCallback } from "react";

interface Detection {
    id: string;
    disease: string;
    diseaseFr: string;
    type: string;
    confidence: number;
    x: number;
    y: number;
    width: number;
    height: number;
    timestamp: Date;
    zone: string;
    thumbnail: string;
    color: string;
    borderColor: string;
    icon: string;
}

interface LiveFeedProps {
    onDetection: (detection: Detection) => void;
    isActive: boolean;
}

// Mock images pour simuler un flux vidéo continu de drone survolant une parcelle agricole
// Images représentant différentes vues de champs agricoles avec plantes, feuilles, sol, etc.
const MOCK_FIELD_IMAGES = [
    "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=1920&q=80", // Champ agricole vert avec rangées de plantes
    "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80", // Vue aérienne de champs cultivés
    "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1920&q=80", // Parcelle agricole avec cultures
    "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=1920&q=80", // Champ avec plantes et sol visible
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920&q=80", // Vue aérienne de terres agricoles
    "https://images.unsplash.com/photo-1464226184884-fa280b80c0d2?w=1920&q=80", // Champs avec motifs de culture
    "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1920&q=80", // Parcelle avec plantes visibles
];

// Vidéos locales de capture caméra drone - vue de dessus d'une parcelle agricole avec plantes
// Les vidéos dans public/ seront affichées successivement en boucle
// Note: Assurez-vous que les fichiers sont nommés correctement (sans double extension)
// Vidéos locales de capture caméra drone - vue de dessus d'une parcelle agricole avec plantes
// Les vidéos dans public/ seront affichées successivement en boucle
// Vérifié: Seulement 2 vidéos disponibles dans public/
const DRONE_VIDEO_URLS = [
    "/drone-video-1.mp4.mov", // Première vidéo
    "/drone-video-2.mp4.mov", // Deuxième vidéo
];

// Disease data with bilingual labels and detection types
const DISEASE_DATA = [
    {
        name: "Leaf Spot",
        nameFr: "Tache foliaire",
        type: "Disease",
        thumbnail: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&q=80",
        icon: "🍂",
        color: "#EF4444", // Red for disease
        borderColor: "#DC2626"
    },
    {
        name: "Powdery Mildew",
        nameFr: "Oïdium",
        type: "Disease",
        thumbnail: "https://images.unsplash.com/photo-1598512752271-33f913a5af13?w=200&q=80",
        icon: "⚪",
        color: "#F97316", // Orange for fungal disease
        borderColor: "#EA580C"
    },
    {
        name: "Rust",
        nameFr: "Rouille",
        type: "Disease",
        thumbnail: "https://images.unsplash.com/photo-1509587584298-0f3b3a3a1797?w=200&q=80",
        icon: "🟠",
        color: "#F97316",
        borderColor: "#EA580C"
    },
    {
        name: "Nutrient Deficiency",
        nameFr: "Carence nutritionnelle",
        type: "Deficiency",
        thumbnail: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=200&q=80",
        icon: "🌿",
        color: "#EAB308", // Yellow for deficiency
        borderColor: "#CA8A04"
    },
    {
        name: "Aphids",
        nameFr: "Pucerons",
        type: "Pest",
        thumbnail: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=200&q=80",
        icon: "🐛",
        color: "#EF4444", // Red for pest
        borderColor: "#DC2626"
    },
    {
        name: "Spider Mites",
        nameFr: "Acariens",
        type: "Pest",
        thumbnail: "https://images.unsplash.com/photo-1597916829826-02e5bb4a54e0?w=200&q=80",
        icon: "🔴",
        color: "#EF4444",
        borderColor: "#DC2626"
    },
    {
        name: "Thrips",
        nameFr: "Thrips",
        type: "Pest",
        thumbnail: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=200&q=80",
        icon: "🪲",
        color: "#EF4444",
        borderColor: "#DC2626"
    },
    {
        name: "Healthy",
        nameFr: "Sain",
        type: "Normal",
        thumbnail: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=200&q=80",
        icon: "✅",
        color: "#4CAF50", // Green for healthy
        borderColor: "#22C55E"
    },
];

const ZONES = ["Parcelle Nord-Est", "Parcelle Sud", "Parcelle Ouest", "Zone Centrale", "Bordure Nord"];

export default function LiveFeed({ onDetection, isActive }: LiveFeedProps) {
    const [detections, setDetections] = useState<Detection[]>([]);
    const [scanLine, setScanLine] = useState(0);
    const [isScanning, setIsScanning] = useState(false);
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const [newDetections, setNewDetections] = useState<Set<string>>(new Set());
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Handle video error and fallback to next URL
    const handleVideoError = useCallback((e: any) => {
        console.error(`Video ${currentVideoIndex + 1} failed to load:`, e);
        console.error(`Attempted URL: ${DRONE_VIDEO_URLS[currentVideoIndex]}`);
        if (currentVideoIndex < DRONE_VIDEO_URLS.length - 1) {
            console.log(`Video ${currentVideoIndex + 1} failed, trying next...`);
            setCurrentVideoIndex(prev => prev + 1);
        } else {
            // Loop back to first video if all failed
            console.log("All videos failed, looping back to first");
            setCurrentVideoIndex(0);
        }
    }, [currentVideoIndex]);

    // Handle video end - loop the same video if only one, or move to next
    const handleVideoEnd = useCallback(() => {
        if (DRONE_VIDEO_URLS.length > 1) {
            const nextIndex = (currentVideoIndex + 1) % DRONE_VIDEO_URLS.length;
            console.log(`Video ${currentVideoIndex + 1} ended, switching to video ${nextIndex + 1}`);
            setCurrentVideoIndex(nextIndex);
        } else {
            // If only one video, restart it
            console.log("Video ended, restarting...");
            if (videoRef.current) {
                videoRef.current.currentTime = 0;
                videoRef.current.play().catch(e => console.log("Autoplay prevented:", e));
            }
        }
    }, [currentVideoIndex]);

    // Handle video playback based on active state
    useEffect(() => {
        if (videoRef.current) {
            // Reset video when index changes
            videoRef.current.load();
            // Small delay to ensure video is ready
            setTimeout(() => {
                if (videoRef.current && isActive) {
                    const playPromise = videoRef.current.play();
                    if (playPromise !== undefined) {
                        playPromise
                            .then(() => {
                                console.log(`▶️ Playing video ${currentVideoIndex + 1}: ${DRONE_VIDEO_URLS[currentVideoIndex]}`);
                            })
                            .catch(e => console.log("Autoplay prevented:", e));
                    }
                } else if (videoRef.current && !isActive) {
                    videoRef.current.pause();
                }
            }, 100);
        }
    }, [isActive, currentVideoIndex]);

    // Animate scan line
    useEffect(() => {
        if (!isActive) return;

        const scanInterval = setInterval(() => {
            setScanLine(prev => (prev >= 100 ? 0 : prev + 1.5));
        }, 40);

        return () => clearInterval(scanInterval);
    }, [isActive]);

    // Simulate random detections with progressive appearance
    useEffect(() => {
        if (!isActive) return;

        intervalRef.current = setInterval(() => {
            // 30% chance of detection (excluding healthy)
            if (Math.random() > 0.70) {
                // Filter out healthy from random selection (only show when explicitly needed)
                const diseaseOptions = DISEASE_DATA.filter(d => d.type !== "Normal");
                const diseaseInfo = diseaseOptions[Math.floor(Math.random() * diseaseOptions.length)];

                // Random position logic - mostly centered but varied
                const detectionId = `det-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                const detection: Detection = {
                    id: detectionId,
                    disease: diseaseInfo.name,
                    diseaseFr: diseaseInfo.nameFr,
                    type: diseaseInfo.type,
                    confidence: Math.floor(Math.random() * 20) + 75,
                    // Position in center area where crops are visible (avoiding edges)
                    x: Math.floor(Math.random() * 60) + 20, // 20-80% from left
                    y: Math.floor(Math.random() * 50) + 25, // 25-75% from top
                    width: Math.floor(Math.random() * 8) + 10, // 10-18% width
                    height: Math.floor(Math.random() * 8) + 8, // 8-16% height
                    timestamp: new Date(),
                    zone: ZONES[Math.floor(Math.random() * ZONES.length)],
                    thumbnail: diseaseInfo.thumbnail,
                    color: diseaseInfo.color,
                    borderColor: diseaseInfo.borderColor,
                    icon: diseaseInfo.icon,
                };

                // Mark as new for animation
                setNewDetections(prev => new Set(prev).add(detectionId));
                
                // Remove from new detections after animation completes
                setTimeout(() => {
                    setNewDetections(prev => {
                        const next = new Set(prev);
                        next.delete(detectionId);
                        return next;
                    });
                }, 1000);

                setDetections(prev => [...prev.slice(-4), detection]);
                onDetection(detection);

                // Trigger scan flash effect
                setIsScanning(true);
                setTimeout(() => setIsScanning(false), 500);
            }
        }, 3500);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isActive, onDetection]);

    return (
        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-white/10 group">
            {/* Video Element */}
            {DRONE_VIDEO_URLS.length > 0 ? (
                <>
                    <video
                        ref={videoRef}
                        key={currentVideoIndex}
                        className="absolute inset-0 w-full h-full object-cover"
                        src={DRONE_VIDEO_URLS[currentVideoIndex]}
                        muted
                        playsInline
                        autoPlay
                        loop={false}
                        preload="auto"
                        crossOrigin="anonymous"
                        onError={(e) => {
                            console.error("❌ Video error:", e);
                            handleVideoError(e);
                        }}
                        onEnded={handleVideoEnd}
                        onLoadedData={() => {
                            console.log(`✅ Video ${currentVideoIndex + 1}/${DRONE_VIDEO_URLS.length} loaded successfully: ${DRONE_VIDEO_URLS[currentVideoIndex]}`);
                            if (videoRef.current && isActive) {
                                videoRef.current.play().catch(e => console.log("Autoplay prevented:", e));
                            }
                        }}
                        onCanPlay={() => {
                            console.log(`▶️ Video ${currentVideoIndex + 1} can play`);
                            if (videoRef.current && isActive) {
                                videoRef.current.play().catch(e => console.log("Autoplay prevented:", e));
                            }
                        }}
                        onLoadStart={() => {
                            console.log(`🔄 Loading video ${currentVideoIndex + 1}: ${DRONE_VIDEO_URLS[currentVideoIndex]}`);
                        }}
                        onStalled={() => {
                            console.warn("⚠️ Video stalled, trying to reload...");
                            if (videoRef.current) {
                                videoRef.current.load();
                            }
                        }}
                    />
                    {/* Debug info overlay - remove in production */}
                    <div className="absolute top-2 left-2 bg-black/70 px-2 py-1 rounded text-xs text-white/60 z-50 font-mono">
                        Video: {DRONE_VIDEO_URLS[currentVideoIndex]}
                    </div>
                </>
            ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                    <div className="text-center text-white/60">
                        <svg className="w-16 h-16 mx-auto mb-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <p className="text-sm">Aucune vidéo configurée</p>
                    </div>
                </div>
            )}

            {/* Scan Line Effect */}
            {isActive && (
                <>
                    <div
                        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#4CAF50] to-transparent opacity-70 pointer-events-none z-10"
                        style={{ top: `${scanLine}%` }}
                    />
                    {/* Grid overlay */}
                    <div className="absolute inset-0 pointer-events-none opacity-20 z-10" style={{
                        backgroundImage: `
              linear-gradient(rgba(76,175,80,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(76,175,80,0.1) 1px, transparent 1px)
            `,
                        backgroundSize: '50px 50px'
                    }} />
                </>
            )}

            {/* Scan flash effect */}
            {isScanning && (
                <div className="absolute inset-0 bg-[#4CAF50]/10 animate-pulse pointer-events-none z-10" />
            )}

            {/* Detection Bounding Boxes with progressive animation */}
            {detections.map((det, idx) => {
                const isNew = newDetections.has(det.id);
                const isHealthy = det.type === "Normal";
                
                return (
                    <div
                        key={det.id}
                        className={`absolute border-2 rounded-sm z-20 transition-all duration-700 ${
                            isNew 
                                ? 'animate-[fadeInScale_0.6s_ease-out]' 
                                : isHealthy 
                                    ? 'animate-pulse-slow' 
                                    : 'animate-pulse'
                        }`}
                        style={{
                            left: `${det.x}%`,
                            top: `${det.y}%`,
                            width: `${det.width}%`,
                            height: `${det.height}%`,
                            borderColor: det.borderColor,
                            backgroundColor: `${det.color}15`,
                            boxShadow: `0 0 20px ${det.color}40`,
                            animationDelay: isNew ? '0ms' : `${idx * 100}ms`,
                            transform: isNew ? 'scale(0.8)' : 'scale(1)',
                        }}
                    >
                        {/* Detection label with type indicator */}
                        <div 
                            className="absolute -top-8 left-0 px-2.5 py-1 rounded-md text-[11px] text-white font-bold whitespace-nowrap flex items-center gap-1.5 shadow-xl backdrop-blur-sm z-30"
                            style={{
                                backgroundColor: `${det.color}E6`,
                                border: `1px solid ${det.borderColor}`
                            }}
                        >
                            <span className="text-xs">{det.icon}</span>
                            <span className="font-semibold">{det.disease}</span>
                            <span className="text-white/70">•</span>
                            <span className="font-mono">{det.confidence}%</span>
                            {det.type !== "Normal" && (
                                <span className="ml-1 px-1.5 py-0.5 bg-white/20 rounded text-[9px] font-normal">
                                    {det.type}
                                </span>
                            )}
                        </div>
                        
                        {/* Animated corner markers */}
                        <div 
                            className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2"
                            style={{ borderColor: det.borderColor }}
                        />
                        <div 
                            className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2"
                            style={{ borderColor: det.borderColor }}
                        />
                        <div 
                            className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2"
                            style={{ borderColor: det.borderColor }}
                        />
                        <div 
                            className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2"
                            style={{ borderColor: det.borderColor }}
                        />
                        
                        {/* Pulsing center indicator */}
                        {!isHealthy && (
                            <div 
                                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full animate-ping"
                                style={{ backgroundColor: det.color }}
                            />
                        )}
                    </div>
                );
            })}

            {/* HUD Overlay */}
            <div className="absolute inset-0 pointer-events-none z-30">
                {/* Top Bar */}
                <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start bg-gradient-to-b from-black/60 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="bg-black/70 backdrop-blur px-3 py-1.5 rounded-lg flex items-center gap-2 border border-white/10">
                            <span className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-red-500 animate-pulse' : 'bg-gray-500'}`} />
                            <span className="text-white text-xs font-bold tracking-wider">{isActive ? 'LIVE' : 'PAUSED'}</span>
                        </div>
                        <div className="bg-black/70 backdrop-blur px-3 py-1.5 rounded-lg border border-white/10">
                            <span className="text-[#4CAF50] text-xs font-mono">REC ●</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="bg-black/70 backdrop-blur px-3 py-1.5 rounded-lg border border-white/10">
                            <span className="text-white/70 text-xs font-mono">
                                {new Date().toLocaleTimeString('fr-FR')}
                            </span>
                        </div>
                        <div className="bg-black/70 backdrop-blur px-3 py-1.5 rounded-lg border border-white/10">
                            <span className="text-white/70 text-xs">ALT: 45m</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4 text-xs">
                            <div className="flex items-center gap-2">
                                <span className="text-white/50">Flux:</span>
                                <span className="text-white font-mono">HD Link</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-white/50">Mode:</span>
                                <span className="text-[#4CAF50] font-bold">NDVI</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-white/50">Détections:</span>
                                <span className={`font-bold ${detections.length > 0 ? 'text-red-500' : 'text-[#4CAF50]'}`}>
                                    {detections.length}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-[#4CAF50]" />
                                <span className="text-white/50 text-xs">4K</span>
                            </div>
                            <div className="text-white/50 text-xs">30 FPS</div>
                            <div className="flex items-center gap-1">
                                <span className="text-white/50 text-xs">GPS</span>
                                <span className="text-[#4CAF50] text-xs">●</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Crosshair */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <svg className="w-20 h-20 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="8" strokeWidth="0.3" strokeDasharray="2 2" />
                        <line x1="12" y1="4" x2="12" y2="8" strokeWidth="0.5" />
                        <line x1="12" y1="16" x2="12" y2="20" strokeWidth="0.5" />
                        <line x1="4" y1="12" x2="8" y2="12" strokeWidth="0.5" />
                        <line x1="16" y1="12" x2="20" y2="12" strokeWidth="0.5" />
                        <circle cx="12" cy="12" r="2" strokeWidth="0.5" />
                    </svg>
                </div>

                {/* Corner brackets */}
                <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-white/30" />
                <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-white/30" />
                <div className="absolute bottom-12 left-4 w-8 h-8 border-b-2 border-l-2 border-white/30" />
                <div className="absolute bottom-12 right-4 w-8 h-8 border-b-2 border-r-2 border-white/30" />
            </div>

            {/* Legend */}
            <div className="absolute bottom-14 left-4 flex gap-2 text-[10px] z-30">
                <div className="bg-black/60 backdrop-blur px-2 py-1 rounded flex items-center gap-1 border border-white/10">
                    <div className="w-2 h-2 rounded-full bg-[#4CAF50]" />
                    <span className="text-white/70">Sain</span>
                </div>
                <div className="bg-black/60 backdrop-blur px-2 py-1 rounded flex items-center gap-1 border border-white/10">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span className="text-white/70">Stress</span>
                </div>
                <div className="bg-black/60 backdrop-blur px-2 py-1 rounded flex items-center gap-1 border border-white/10">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-white/70">Maladie</span>
                </div>
            </div>
        </div>
    );
}

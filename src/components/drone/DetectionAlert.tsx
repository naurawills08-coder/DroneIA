"use client";
import { useEffect, useState } from "react";

interface Detection {
    id: string;
    disease: string;
    confidence: number;
    timestamp: Date;
    x?: number;
    y?: number;
}

interface DetectionAlertProps {
    detection: Detection | null;
    onDismiss: () => void;
    onViewOnMap?: (detection: Detection) => void;
}

export default function DetectionAlert({ detection, onDismiss, onViewOnMap }: DetectionAlertProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (detection) {
            setIsVisible(true);
            // Auto dismiss after 5 seconds
            const timer = setTimeout(() => {
                setIsVisible(false);
                setTimeout(onDismiss, 300);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [detection, onDismiss]);

    const handleViewOnMap = () => {
        if (detection) {
            // Scroll to field map
            const fieldMap = document.getElementById('field-map');
            if (fieldMap) {
                fieldMap.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Add highlight effect
                fieldMap.classList.add('ring-4', 'ring-main', 'ring-opacity-100');
                setTimeout(() => {
                    fieldMap.classList.remove('ring-4', 'ring-main', 'ring-opacity-100');
                }, 2000);
            }
            // Call callback if provided
            if (onViewOnMap) {
                onViewOnMap(detection);
            }
            // Dismiss the alert
            setIsVisible(false);
            setTimeout(onDismiss, 300);
        }
    };

    if (!detection) return null;

    return (
        <div
            className={`fixed top-24 right-4 z-50 transition-all duration-300 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}
        >
            <div className="bg-red-500/90 backdrop-blur-md rounded-xl p-4 shadow-2xl border border-red-400/50 max-w-sm">
                <div className="flex items-start gap-3">
                    {/* Alert Icon */}
                    <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                        <h4 className="text-white font-bold text-sm">⚠️ Maladie Détectée!</h4>
                        <p className="text-white/90 text-lg font-bold mt-1">
                            {detection.disease}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-white/70 text-xs">
                            <span>Confiance: {detection.confidence}%</span>
                            <span>{detection.timestamp.toLocaleTimeString('fr-FR')}</span>
                        </div>
                    </div>

                    {/* Close Button */}
                    <button
                        onClick={() => {
                            setIsVisible(false);
                            setTimeout(onDismiss, 300);
                        }}
                        className="flex-shrink-0 text-white/70 hover:text-white"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Action Button */}
                <button
                    onClick={handleViewOnMap}
                    className="w-full mt-3 bg-white/20 hover:bg-white/30 text-white py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    Voir sur la carte
                </button>
            </div>
        </div>
    );
}


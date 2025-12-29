"use client";
import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface WeatherData {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    description: string;
    icon: string;
    isMock: boolean;
}

export default function WeatherWidget() {
    const [weather, setWeather] = useState<WeatherData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const token = localStorage.getItem("token");

                // First get user's location from profile
                const userRes = await axios.get("/api/auth/me", {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const userLocation = userRes.data.data?.location;

                if (!userLocation || !userLocation.lat || !userLocation.lng) {
                    setError("Location non définie");
                    setLoading(false);
                    return;
                }

                // Fetch weather for user's location
                const weatherRes = await axios.get(`/api/weather?lat=${userLocation.lat}&lng=${userLocation.lng}`);

                if (weatherRes.data.success) {
                    setWeather(weatherRes.data.data);
                } else {
                    setError("Impossible de charger la météo");
                }
            } catch (err) {
                console.error("Weather fetch error:", err);
                setError("Erreur de chargement");
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, []);

    // Weather icon based on description/icon code
    const getWeatherIcon = () => {
        if (!weather) return null;

        const iconCode = weather.icon || "01d";
        const isNight = iconCode.includes("n");
        const code = iconCode.replace(/[dn]/, "");

        // Sun icon
        if (code === "01") {
            return (
                <svg className={`w-full h-full ${isNight ? 'text-yellow-300' : 'text-yellow-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
                </svg>
            );
        }

        // Cloud icons
        if (["02", "03", "04"].includes(code)) {
            return (
                <svg className="w-full h-full text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"></path>
                </svg>
            );
        }

        // Rain icons
        if (["09", "10", "11"].includes(code)) {
            return (
                <svg className="w-full h-full text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z M8 19v2m4-2v2m4-2v2"></path>
                </svg>
            );
        }

        // Default sun
        return (
            <svg className="w-full h-full text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
        );
    };

    // Drone flight conditions based on wind and weather
    const getDroneCondition = () => {
        if (!weather) return { status: "Inconnu", color: "gray" };

        if (weather.windSpeed > 35) {
            return { status: "Vol Déconseillé", color: "red" };
        } else if (weather.windSpeed > 20 || weather.humidity > 85) {
            return { status: "Conditions Difficiles", color: "yellow" };
        }
        return { status: "Conditions Optimales", color: "green" };
    };

    const droneCondition = getDroneCondition();

    // Loading state
    if (loading) {
        return (
            <div className="bg-gradient-to-br from-[#1a1a1a] to-black rounded-xl border border-white/5 p-6 shadow-xl h-full text-white relative overflow-hidden animate-pulse">
                <div className="h-6 w-32 bg-white/10 rounded mb-6"></div>
                <div className="flex justify-between items-center mb-6">
                    <div className="h-14 w-24 bg-white/10 rounded"></div>
                    <div className="w-16 h-16 bg-white/10 rounded-full"></div>
                </div>
                <div className="space-y-3">
                    <div className="h-12 bg-white/5 rounded-lg"></div>
                    <div className="h-12 bg-white/5 rounded-lg"></div>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="bg-gradient-to-br from-[#1a1a1a] to-black rounded-xl border border-white/5 p-6 shadow-xl h-full text-white relative overflow-hidden">
                <h3 className="text-xl font-bold font-nunito mb-6">Météo Locale</h3>
                <div className="flex flex-col items-center justify-center h-[calc(100%-3rem)] text-white/40">
                    <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"></path>
                    </svg>
                    <p className="text-sm">{error}</p>
                    <p className="text-xs mt-1 text-white/20">Définissez votre position dans le profil</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-[#1a1a1a] to-black rounded-xl border border-white/5 p-6 shadow-xl h-full text-white relative overflow-hidden group">

            {/* Background Decoration */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-500/10 blur-3xl rounded-full"></div>

            <div className="flex items-center justify-between mb-6 relative z-10">
                <h3 className="text-xl font-bold font-nunito">Météo Locale</h3>
                {weather?.isMock && (
                    <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Demo</span>
                )}
            </div>

            <div className="flex flex-col gap-6 relative z-10">
                <div className="flex justify-between items-center">
                    <div>
                        <span className="text-5xl font-black tracking-tighter">{weather?.temperature}°</span>
                        <p className="text-white/50 text-sm mt-1 capitalize">{weather?.description}</p>
                    </div>
                    <div className="w-16 h-16 animate-[spin_10s_linear_infinite]">
                        {getWeatherIcon()}
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                        <div className="flex items-center gap-3">
                            <span className="text-white/40">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                                </svg>
                            </span>
                            <span className="text-sm font-bold">Vent</span>
                        </div>
                        <span className="text-sm font-bold text-main">{weather?.windSpeed} km/h {weather?.windDirection}</span>
                    </div>

                    <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                        <div className="flex items-center gap-3">
                            <span className="text-white/40">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
                                </svg>
                            </span>
                            <span className="text-sm font-bold">Humidité</span>
                        </div>
                        <span className="text-sm font-bold text-blue-400">{weather?.humidity}%</span>
                    </div>
                </div>

                <div className={`bg-${droneCondition.color}-500/20 border border-${droneCondition.color}-500/30 p-3 rounded-lg text-center`}
                    style={{
                        backgroundColor: droneCondition.color === 'green' ? 'rgba(34, 197, 94, 0.2)'
                            : droneCondition.color === 'yellow' ? 'rgba(234, 179, 8, 0.2)'
                                : 'rgba(239, 68, 68, 0.2)',
                        borderColor: droneCondition.color === 'green' ? 'rgba(34, 197, 94, 0.3)'
                            : droneCondition.color === 'yellow' ? 'rgba(234, 179, 8, 0.3)'
                                : 'rgba(239, 68, 68, 0.3)'
                    }}>
                    <p className={`text-xs font-bold uppercase tracking-widest mb-1`}
                        style={{
                            color: droneCondition.color === 'green' ? 'rgb(74, 222, 128)'
                                : droneCondition.color === 'yellow' ? 'rgb(250, 204, 21)'
                                    : 'rgb(248, 113, 113)'
                        }}>
                        Vol de Drone
                    </p>
                    <p className="text-white font-bold text-sm">{droneCondition.status}</p>
                </div>
            </div>
        </div>
    );
}


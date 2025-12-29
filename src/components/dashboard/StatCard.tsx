"use client";
import React from 'react';

interface StatCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    trend?: string;
    trendUp?: boolean; // true for green, false for red
    color?: string; // e.g., "from-blue-500 to-blue-600"
}

export default function StatCard({ title, value, icon, trend, trendUp, color = "from-main to-second" }: StatCardProps) {
    return (
        <div className="relative group overflow-hidden rounded-2xl bg-[#1a1a1a] border border-white/5 p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">

            {/* Ambient Background Glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${color} opacity-10 blur-2xl rounded-full group-hover:opacity-20 transition-opacity`}></div>

            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-2">{title}</p>
                    <h3 className="text-4xl font-black text-white mb-2 tracking-tight">{value}</h3>

                    {trend && (
                        <div className={`flex items-center gap-1 text-xs font-bold ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
                            <span>{trendUp ? '↑' : '↓'}</span>
                            <span>{trend}</span>
                            <span className="text-white/30 font-normal ml-1">vs mois dernier</span>
                        </div>
                    )}
                </div>

                <div className={`p-3 rounded-xl bg-gradient-to-br ${color} shadow-lg text-white`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}

"use client";
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
    { name: 'Lun', health: 85 },
    { name: 'Mar', health: 88 },
    { name: 'Mer', health: 92 },
    { name: 'Jeu', health: 89 },
    { name: 'Ven', health: 94 },
    { name: 'Sam', health: 91 },
    { name: 'Dim', health: 95 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#1a1a1a] border border-white/10 p-4 rounded-lg shadow-xl">
                <p className="text-white font-bold mb-1">{label}</p>
                <p className="text-main text-sm">
                    Santé Moyenne: <span className="font-bold text-white">{payload[0].value}%</span>
                </p>
            </div>
        );
    }
    return null;
};

export default function HealthChart() {
    return (
        <div className="bg-gray rounded-xl border border-white/5 p-6 shadow-xl h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold font-nunito text-white">Tendance de Santé</h3>
                <select className="bg-white/5 border border-white/10 rounded-lg text-xs text-white px-3 py-1 focus:outline-none hover:bg-white/10 transition-colors">
                    <option>7 derniers jours</option>
                    <option>30 derniers jours</option>
                </select>
            </div>

            <div className="flex-1 min-h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis
                            dataKey="name"
                            stroke="#ffffff40"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            dy={10}
                        />
                        <YAxis
                            stroke="#ffffff40"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            domain={[60, 100]}
                            tickFormatter={(value) => `${value}%`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="health"
                            stroke="#0EA5E9"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorHealth)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

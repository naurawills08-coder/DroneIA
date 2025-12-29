"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";

interface Prediction {
    _id: string;
    createdAt: string;
    region: string;
    result: {
        status: string;
        disease: string;
    }
}

export default function PredictionsList() {
    const [analyses, setAnalyses] = useState<Prediction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPredictions = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get("/api/predictions", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.success) {
                    setAnalyses(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch predictions", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPredictions();
    }, []);

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-nunito font-black text-white">
                        Historique des <span className="text-main">Analyses</span>
                    </h1>
                    <p className="text-white/60 font-merriweather text-sm mt-1">Retrouvez tous vos rapports de diagnostic</p>
                </div>

                <Link href="/dashboard/upload" className="bg-main hover:bg-second text-white px-6 py-3 rounded-lg font-bold transition-colors flex items-center gap-2 shadow-lg shadow-main/20">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Nouvelle Analyse
                </Link>
            </div>

            <div className="bg-gray rounded-xl border border-white/5 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10 text-white/60 text-xs uppercase tracking-wider font-bold">
                                <th className="p-4 rounded-tl-xl">Parcelle</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Maladie / Ravageur</th>
                                <th className="p-4">Status</th>
                                <th className="p-4 rounded-tr-xl">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr><td colSpan={5} className="p-8 text-center text-white/50">Chargement...</td></tr>
                            ) : analyses.length === 0 ? (
                                <tr><td colSpan={5} className="p-12 text-center text-white/30">Aucune analyse effectuée pour le moment.</td></tr>
                            ) : analyses.map((item) => (
                                <tr key={item._id} className="hover:bg-white/5 transition-colors group">
                                    <td className="p-4 font-bold text-white group-hover:text-main transition-colors">
                                        {item.region} <span className="text-white/30 font-normal text-xs ml-2">#{item._id.slice(-4)}</span>
                                    </td>
                                    <td className="p-4 text-white/70">{new Date(item.createdAt).toLocaleDateString()}</td>
                                    <td className="p-4 text-white/70">{item.result.disease}</td>
                                    <td className="p-4">
                                        {item.result.status === "Critique" ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-500 border border-red-500/20">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                                                Critique
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-500 border border-green-500/20">
                                                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                Sain
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <Link
                                            href={`/dashboard/prediction/${item._id}`}
                                            className="text-white/40 hover:text-white transition-colors"
                                            title="Voir le rapport"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

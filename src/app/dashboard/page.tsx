"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';
import dynamic from 'next/dynamic';

import StatCard from '@/components/dashboard/StatCard';
import WeatherWidget from '@/components/dashboard/WeatherWidget';

// Dynamically import Recharts component to avoid SSR issues
const HealthChart = dynamic(() => import('@/components/dashboard/HealthChart'), { ssr: false });

interface Prediction {
  _id: string;
  createdAt: string;
  region: string;
  result: {
    status: string;
  }
}

export default function Dashboard() {
  const [recentAnalyses, setRecentAnalyses] = useState<Prediction[]>([]);
  const [stats, setStats] = useState({ total: 0, critical: 0, healthy: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("/api/predictions", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          const all: Prediction[] = res.data.data;
          setRecentAnalyses(all.slice(0, 4)); // Top 4

          const total = all.length;
          const critical = all.filter(p => p.result.status === "Critique").length;
          const healthy = total - critical;
          setStats({ total, critical, healthy });
        }
      } catch (error) {
        console.error("Dashboard fetch error", error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-12">

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-5xl font-nunito font-black text-white">
            Tableau de <span className="text-transparent bg-clip-text bg-gradient-to-r from-main to-second">Bord</span>
          </h1>
          <p className="text-white/60 font-merriweather text-sm mt-2">Bienvenue sur votre interface de pilotage agronomique.</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/upload"
            className="group relative inline-flex items-center justify-center gap-2 bg-main hover:bg-second text-white font-bold py-3 px-8 rounded-xl transition-all duration-300 shadow-lg shadow-main/25 hover:shadow-second/25 overflow-hidden"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer"></div>
            <span className="relative z-10 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
              Nouvelle Analyse
            </span>
          </Link>
        </div>
      </div>

      {/* Row 1: Key Metrics (Stat Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Analyses"
          value={stats.total.toString()}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>}
          trend="12%"
          trendUp={true}
          color="from-blue-500 to-indigo-600"
        />
        <StatCard
          title="Parcelles Saines"
          value={stats.healthy.toString()}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
          trend="5%"
          trendUp={true}
          color="from-emerald-400 to-green-600"
        />
        <StatCard
          title="Alertes Critiques"
          value={stats.critical.toString()}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>}
          trend="2"
          trendUp={false} // Red arrow because more alerts is bad/urgent
          color="from-red-500 to-pink-600"
        />
        <StatCard
          title="Surface Couverte"
          value={`${(stats.total * 2.5).toFixed(1)} ha`}
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
          color="from-yellow-400 to-orange-500"
        />
      </div>

      {/* Row 2: Charts & Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[400px]">
        <div className="lg:col-span-2 h-full">
          <HealthChart />
        </div>
        <div className="h-full">
          <WeatherWidget />
        </div>
      </div>

      {/* Row 3: Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#1a1a1a] rounded-xl border border-white/5 p-6 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold font-nunito text-white">Activités Récents</h3>
            <Link href="/dashboard/prediction" className="text-xs font-bold text-main hover:text-white transition-colors bg-main/10 px-3 py-1 rounded-full">Voir l'historique</Link>
          </div>

          <div className="space-y-4">
            {recentAnalyses.length === 0 ? (
              <div className="text-center py-10 text-white/30 border-2 border-dashed border-white/5 rounded-xl">
                Aucune activité récente à afficher.
              </div>
            ) : recentAnalyses.map((item) => (
              <div key={item._id} className="flex items-center gap-4 p-4 rounded-xl bg-black/20 border border-white/5 hover:border-main/50 transition-all duration-300 group">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${item.result.status === 'Critique' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                  {item.result.status === 'Critique' ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-bold">{item.region}</h4>
                  <p className="text-white/40 text-xs mt-1">
                    {new Date(item.createdAt).toLocaleDateString()} à {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <Link
                  href={`/dashboard/prediction/${item._id}`}
                  className="opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300 bg-white/10 hover:bg-white text-white hover:text-black px-4 py-2 rounded-lg text-sm font-bold"
                >
                  Détails
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#1a1a1a] to-black rounded-xl border border-white/5 p-6 shadow-xl flex flex-col justify-center gap-4">
          <h3 className="text-xl font-bold font-nunito text-white mb-2">Actions Rapides</h3>

          <Link href="/dashboard/upload" className="flex items-center gap-4 p-4 rounded-xl bg-main/10 border border-main/20 hover:bg-main hover:border-main transition-all group">
            <div className="p-3 bg-black/20 rounded-lg text-white group-hover:bg-white/20 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
            </div>
            <div>
              <span className="block text-white font-bold group-hover:translate-x-1 transition-transform">Nouvelle Analyse</span>
              <span className="text-white/50 text-xs">Uploader image aérienne</span>
            </div>
          </Link>

          <Link href="/dashboard/form" className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all group">
            <div className="p-3 bg-black/20 rounded-lg text-white group-hover:bg-white/20 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            </div>
            <div>
              <span className="block text-white font-bold group-hover:translate-x-1 transition-transform">Saisie Manuelle</span>
              <span className="text-white/50 text-xs">Formulaire terrain</span>
            </div>
          </Link>

          <button
            onClick={() => window.alert('Fonctionnalité Démo: Connexion Drone simulee')}
            className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-blue-500/20 hover:border-blue-500/50 transition-all group"
          >
            <div className="p-3 bg-black/20 rounded-lg text-blue-400 group-hover:text-blue-300 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
            </div>
            <div className="text-left">
              <span className="block text-white font-bold group-hover:translate-x-1 transition-transform">Statut Drone</span>
              <span className="text-green-400 text-xs font-bold animate-pulse">● Connecté</span>
            </div>
          </button>
        </div>
      </div>

    </div>
  );
}

"use client";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import dynamic from "next/dynamic";

const MapPicker = dynamic(() => import("@/components/MapPicker"), {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[#1a1a1a] animate-pulse rounded-lg" />
});

export default function Profile() {
    const [profile, setProfile] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        plantTypes: [] as string[],
        location: null as { lat: number; lng: number } | null,
        profileImage: "",
        totalSurface: 0,
        soilType: ""
    });

    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false); // Toggle View/Edit
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // Crop selection logic
    const [availablePlants, setAvailablePlants] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        const fetchProfileAndCrops = async () => {
            try {
                const token = localStorage.getItem("token");
                const [userRes, cropsRes] = await Promise.all([
                    axios.get("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get("/api/crops")
                ]);

                if (userRes.data.success) {
                    const userData = userRes.data.data;
                    console.log("Fetched User Data:", userData); // Debug log
                    setProfile({
                        firstName: userData.firstName || "",
                        lastName: userData.lastName || "",
                        email: userData.email || "",
                        phone: userData.phone || "",
                        location: userData.location || null,
                        plantTypes: userData.plantTypes || [],
                        profileImage: userData.profileImage || "",
                        totalSurface: userData.totalSurface || 0,
                        soilType: userData.soilType || ""
                    });
                }

                if (cropsRes.data.success && cropsRes.data.data.length > 0) {
                    setAvailablePlants(cropsRes.data.data.map((c: any) => c.name));
                } else {
                    // Fallback crops if API Empty or Failed
                    setAvailablePlants(["Blé", "Maïs", "Tomate", "Pomme de terre", "Vigne", "Olivier", "Tournesol", "Soja"]);
                }

            } catch (error) {
                console.error("Failed to load profile", error);
                setMessage({ text: "Impossible de charger le profil.", type: 'error' });
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfileAndCrops();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setMessage(null);

        try {
            const token = localStorage.getItem("token");
            await axios.put("/api/auth/me", profile, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage({ text: "Profil mis à jour avec succès !", type: 'success' });
            setIsEditing(false); // Switch back to view mode
        } catch (error) {
            console.error("Update failed", error);
            setMessage({ text: "Erreur lors de la mise à jour.", type: 'error' });
        } finally {
            setIsSaving(false);
        }
    };

    const handlePlantToggle = (plant: string) => {
        setProfile(prev => ({
            ...prev,
            plantTypes: prev.plantTypes.includes(plant)
                ? prev.plantTypes.filter(p => p !== plant)
                : [...prev.plantTypes, plant]
        }));
    };

    const handleCancel = () => {
        setIsEditing(false);
        // Ideally reload profile to reset changes, or duplicate state for editing buffer.
        // For now, simpler cancel.
        window.location.reload();
    };

    if (isLoading) return <div className="text-white text-center py-20 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
        <span className="font-nunito">Chargement de votre profil...</span>
    </div>;

    const initial = profile.firstName ? profile.firstName[0].toUpperCase() : "U";

    return (
        <div className="w-full max-w-6xl mx-auto p-6 md:p-12 space-y-12 animate-fade-in pb-20">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-white/10 pb-8">
                <div className="flex items-center gap-6">
                    <div className="relative group">
                        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/20 shadow-2xl bg-[#1a1a1a] flex items-center justify-center">
                            {profile.profileImage ? (
                                <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-4xl font-bold text-white/60">{initial}</span>
                            )}
                        </div>
                        {isEditing && (
                            <div
                                className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => document.getElementById("profile_edit_upload")?.click()}
                            >
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg>
                            </div>
                        )}
                        <input
                            id="profile_edit_upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => setProfile(prev => ({ ...prev, profileImage: reader.result as string }));
                                    reader.readAsDataURL(file);
                                }
                            }}
                        />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-white font-nunito tracking-tight">
                            {profile.firstName} <span className="text-white/50">{profile.lastName}</span>
                        </h1>
                        <p className="text-main font-bold uppercase tracking-widest text-xs mt-2 bg-main/10 inline-block px-3 py-1 rounded-full">
                            Agriculteur / Utilisateur
                        </p>
                    </div>
                </div>
                {!isEditing && (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-6 py-3 rounded-xl transition-all font-bold flex items-center gap-2 group backdrop-blur-sm"
                    >
                        <svg className="w-5 h-5 text-main group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                        Modifier le Profil
                    </button>
                )}
            </div>

            {/* Content Section */}
            <form onSubmit={handleSave}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column: Info Card */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-gray/50 backdrop-blur-md rounded-3xl border border-white/5 p-8 shadow-2xl h-full flex flex-col justify-between">
                            <div>
                                <h3 className="text-white font-bold text-xl mb-6 flex items-center gap-2">
                                    <svg className="w-5 h-5 text-main" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Informations Personnelles
                                </h3>
                                <div className="space-y-5">
                                    <div className="group">
                                        <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2 flex items-center gap-2 group-hover:text-main transition-colors">
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                            Prénom
                                        </label>
                                        {isEditing ? (
                                            <input
                                                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-main font-bold transition-colors"
                                                value={profile.firstName} onChange={e => setProfile({ ...profile, firstName: e.target.value })}
                                                placeholder="Votre prénom"
                                            />
                                        ) : (
                                            <p className="text-white text-lg font-semibold bg-black/20 px-4 py-3 rounded-lg border border-white/5">{profile.firstName || "Non renseigné"}</p>
                                        )}
                                    </div>
                                    <div className="group">
                                        <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2 flex items-center gap-2 group-hover:text-main transition-colors">
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Nom
                                        </label>
                                        {isEditing ? (
                                            <input
                                                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-main font-bold transition-colors"
                                                value={profile.lastName} onChange={e => setProfile({ ...profile, lastName: e.target.value })}
                                                placeholder="Votre nom"
                                            />
                                        ) : (
                                            <p className="text-white text-lg font-semibold bg-black/20 px-4 py-3 rounded-lg border border-white/5">{profile.lastName || "Non renseigné"}</p>
                                        )}
                                    </div>
                                    <div className="group">
                                        <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2 flex items-center gap-2 group-hover:text-main transition-colors">
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            Email
                                        </label>
                                        <p className="text-white/80 text-base font-mono bg-black/20 px-4 py-3 rounded-lg border border-white/5 truncate" title={profile.email}>
                                            {profile.email}
                                        </p>
                                        <p className="text-white/30 text-xs mt-1">Email non modifiable</p>
                                    </div>
                                    <div className="group">
                                        <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2 flex items-center gap-2 group-hover:text-main transition-colors">
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            Téléphone
                                        </label>
                                        {isEditing ? (
                                            <input
                                                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-main font-bold transition-colors"
                                                value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })}
                                                type="tel"
                                                placeholder="+33 6 12 34 56 78"
                                            />
                                        ) : (
                                            <p className="text-white text-lg font-semibold bg-black/20 px-4 py-3 rounded-lg border border-white/5">{profile.phone || "Non renseigné"}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Account Status & Stats */}
                            {!isEditing && (
                                <div className="mt-8 pt-6 border-t border-white/5 space-y-4">
                                    <div className="flex items-center gap-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 p-4 rounded-xl border border-green-500/20">
                                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                                        <div className="flex-1">
                                            <span className="text-green-400 font-bold text-sm block">Compte Actif & Vérifié</span>
                                            <span className="text-green-400/60 text-xs">Membre depuis {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
                                        </div>
                                    </div>
                                    
                                    {/* Quick Stats */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                                            <div className="text-white/50 text-xs mb-1">Cultures</div>
                                            <div className="text-main text-xl font-black">{profile.plantTypes?.length || 0}</div>
                                        </div>
                                        <div className="bg-black/20 p-3 rounded-lg border border-white/5">
                                            <div className="text-white/50 text-xs mb-1">Surface</div>
                                            <div className="text-main text-xl font-black">{profile.totalSurface || 0}ha</div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Farm Data */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Farm Statistics Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 backdrop-blur-md rounded-2xl border border-emerald-500/20 p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                                        <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                    </div>
                                </div>
                                <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Surface Totale</label>
                                {isEditing ? (
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-lg font-bold focus:outline-none focus:border-main"
                                            value={profile.totalSurface}
                                            onChange={e => setProfile({ ...profile, totalSurface: parseFloat(e.target.value) || 0 })}
                                        />
                                        <span className="text-white/60 font-bold">ha</span>
                                    </div>
                                ) : (
                                    <p className="text-emerald-400 text-2xl font-black">
                                        {profile.totalSurface > 0 ? `${profile.totalSurface} ha` : "Non renseigné"}
                                    </p>
                                )}
                            </div>

                            <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 backdrop-blur-md rounded-2xl border border-amber-500/20 p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                        <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                </div>
                                <label className="block text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Type de Sol</label>
                                {isEditing ? (
                                    <select
                                        className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-lg font-bold focus:outline-none focus:border-main"
                                        value={profile.soilType}
                                        onChange={e => setProfile({ ...profile, soilType: e.target.value })}
                                    >
                                        <option value="">Sélectionner...</option>
                                        <option value="Argileux">Argileux</option>
                                        <option value="Sableux">Sableux</option>
                                        <option value="Limoneux">Limoneux</option>
                                        <option value="Calcaire">Calcaire</option>
                                        <option value="Humifère">Humifère</option>
                                        <option value="Mixte">Mixte</option>
                                    </select>
                                ) : (
                                    <p className="text-amber-400 text-2xl font-black">
                                        {profile.soilType || "Non renseigné"}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="bg-gray/50 backdrop-blur-md rounded-3xl border border-white/5 p-8 shadow-2xl">
                            <h3 className="text-white font-bold text-xl mb-6 flex items-center gap-2">
                                <svg className="w-5 h-5 text-main" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Mes Cultures
                            </h3>

                            {/* Crops Display */}
                            <div className="mb-8">
                                <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-4">Cultures Suivies ({profile.plantTypes?.length || 0})</label>
                                <div className="flex flex-wrap gap-3">
                                    {profile.plantTypes && profile.plantTypes.length > 0 ? (
                                        profile.plantTypes.map(plant => (
                                            <span key={plant} className={`
                                                inline-flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-default
                                                ${isEditing
                                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-red-500/15 hover:text-red-400 hover:border-red-500/30 cursor-pointer group'
                                                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}
                                            `}>
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                </svg>
                                                {plant}
                                                {isEditing && (
                                                    <button type="button" onClick={() => handlePlantToggle(plant)} className="ml-2 opacity-60 hover:opacity-100 transition-opacity">
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                                    </button>
                                                )}
                                            </span>
                                        ))
                                    ) : (
                                        <div className="w-full py-8 text-center bg-black/20 rounded-xl border border-white/5">
                                            <svg className="w-12 h-12 text-white/20 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <span className="text-white/30 italic text-sm block">Aucune culture enregistrée.</span>
                                        </div>
                                    )}
                                    {isEditing && (
                                        <div className="relative inline-block w-full" ref={dropdownRef}>
                                            <div className="relative">
                                                <input
                                                    className="w-full bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-main"
                                                    placeholder="🔍 Rechercher et ajouter une culture..."
                                                    value={searchTerm}
                                                    onChange={(e) => { setSearchTerm(e.target.value); setShowDropdown(true); }}
                                                    onFocus={() => setShowDropdown(true)}
                                                />
                                                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                </svg>
                                            </div>
                                            {showDropdown && (
                                                <div className="absolute z-50 left-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl max-h-[200px] overflow-y-auto custom-scrollbar p-2">
                                                    {availablePlants
                                                        .filter(p => p.toLowerCase().includes(searchTerm.toLowerCase()) && !profile.plantTypes.includes(p))
                                                        .map(plant => (
                                                            <button key={plant} type="button" onClick={() => { handlePlantToggle(plant); setSearchTerm(""); }} className="w-full text-left px-3 py-2 rounded-lg text-sm text-white hover:bg-white/10 flex items-center justify-between group transition-colors">
                                                                <span className="flex items-center gap-2">
                                                                    <svg className="w-4 h-4 text-main" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                                    </svg>
                                                                    {plant}
                                                                </span>
                                                                <span className="text-main opacity-0 group-hover:opacity-100 transition-opacity">Ajouter</span>
                                                            </button>
                                                        ))
                                                    }
                                                    {availablePlants.filter(p => p.toLowerCase().includes(searchTerm.toLowerCase()) && !profile.plantTypes.includes(p)).length === 0 && (
                                                        <div className="px-3 py-2 text-white/40 text-sm text-center">Aucun résultat</div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {isEditing && (
                                        <div className="w-full mt-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const val = prompt("Nom de la culture personnalisée :");
                                                    if (val && val.trim()) handlePlantToggle(val.trim());
                                                }}
                                                className="text-xs text-main hover:text-white underline flex items-center gap-1"
                                            >
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                </svg>
                                                Ajouter une culture personnalisée
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Map Location */}
                            <div className="mb-6">
                                <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    Localisation de la Parcelle
                                </label>
                                <div className="w-full h-[350px] bg-black/40 rounded-2xl overflow-hidden border border-white/10 relative group">
                                    <div className={`h-full w-full ${isEditing ? "" : "pointer-events-none opacity-80"}`}>
                                        <MapPicker
                                            initialPosition={profile.location}
                                            onSelect={(lat, lng) => isEditing && setProfile(prev => ({ ...prev, location: { lat, lng } }))}
                                        />
                                    </div>

                                    {!isEditing && !profile.location && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                                            <div className="text-center">
                                                <svg className="w-16 h-16 text-white/20 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                </svg>
                                                <p className="text-white/40 text-sm">Aucune localisation enregistrée</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Coordinates Badge */}
                                    {profile.location && (
                                        <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 text-white/90 font-mono text-xs z-[1000] flex gap-4 shadow-xl">
                                            <span className="flex items-center gap-1">
                                                <span className="text-white/60">LAT:</span>
                                                <span className="text-main font-bold">{profile.location.lat.toFixed(5)}</span>
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <span className="text-white/60">LNG:</span>
                                                <span className="text-main font-bold">{profile.location.lng.toFixed(5)}</span>
                                            </span>
                                        </div>
                                    )}
                                </div>
                                {isEditing && (
                                    <p className="text-main text-xs mt-3 flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Mode Édition : Cliquez sur la carte pour définir la localisation
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Actions */}
                {isEditing && (
                    <div className="fixed bottom-8 right-8 flex gap-4 animate-slide-up z-50">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="bg-black/50 backdrop-blur-xl hover:bg-white/10 text-white font-bold py-4 px-8 rounded-2xl border border-white/10 transition-colors shadow-2xl"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="bg-main hover:bg-second text-white font-bold py-4 px-10 rounded-2xl shadow-[0_0_30px_rgba(235,93,71,0.3)] transition-all transform hover:-translate-y-1 scale-100 hover:scale-105"
                        >
                            {isSaving ? "Enregistrement..." : "Sauvegarder les changements"}
                        </button>
                    </div>
                )}

                {/* Changes Saved Message */}
                {message && !isEditing && (
                    <div className="fixed bottom-8 right-8 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl animate-fade-in-up flex items-center gap-3 z-50">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        {message.text}
                    </div>
                )}
            </form>
        </div>
    );
}

"use client";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Logo from "@/components/Logo";
import Link from "next/link";
import dynamic from "next/dynamic";

const MapPicker = dynamic(() => import("@/components/MapPicker"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#1a1a1a] animate-pulse rounded-lg" />
});

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [plantTypes, setPlantTypes] = useState<string[]>([]);
  const [profileImage, setProfileImage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isGeolocating, setIsGeolocating] = useState(false);

  const [availablePlants, setAvailablePlants] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    async function fetchCrops() {
      try {
        const res = await axios.get("/api/crops");
        if (res.data.success) {
          // Just extract names, ignore categories for display
          const crops = res.data.data.map((c: { name: string }) => c.name);
          setAvailablePlants(crops);
        }
      } catch (error) {
        console.error("Failed to fetch crops", error);
      }
    }
    fetchCrops();
  }, []);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handlePlantToggle = (plant: string) => {
    setPlantTypes(prev =>
      prev.includes(plant) ? prev.filter(p => p !== plant) : [...prev, plant]
    );
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }

    setIsGeolocating(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocation({ lat: latitude, lng: longitude });
        setIsGeolocating(false);
      },
      (err) => {
        setIsGeolocating(false);
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError("Vous avez refusé l'accès à votre position.");
            break;
          case err.POSITION_UNAVAILABLE:
            setError("Votre position est actuellement indisponible.");
            break;
          case err.TIMEOUT:
            setError("La demande de géolocalisation a expiré.");
            break;
          default:
            setError("Une erreur est survenue lors de la géolocalisation.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      setIsLoading(false);
      return;
    }

    try {
      await axios.post("/api/auth/register", {
        firstName,
        lastName,
        phone,
        email,
        password,
        location,
        plantTypes,
        profileImage
      });
      window.location.href = "/login?registered=true";
    } catch (error: any) {
      setError(error.response?.data?.error || "Erreur lors de l'inscription.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden py-10">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-main blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-second blur-[100px]"></div>
      </div>

      <div className="w-full max-w-6xl p-8 md:p-12 bg-gray rounded-3xl shadow-2xl border border-white/5 relative z-10 mx-4 flex flex-col justify-center">
        <div className="flex justify-center mb-6">
          <Logo />
        </div>

        <h1 className="text-4xl font-nunito font-black text-white text-center mb-2">Inscription</h1>
        <p className="text-center text-white/60 mb-10 font-merriweather text-sm">Rejoignez la communauté DronIA</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-3 rounded-lg mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Account Details & Plants */}
          <div className="space-y-5">
            <h3 className="text-white font-bold text-lg border-b border-white/10 pb-2">1. Informations Compte</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="firstName">
                  Prénom
                </label>
                <input
                  id="firstName"
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                  placeholder="Jean"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="lastName">
                  Nom
                </label>
                <input
                  id="lastName"
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                  placeholder="Dupont"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Profile Image (Optional) */}
            <div className="flex items-center gap-4">
              <div
                className="relative w-16 h-16 rounded-full bg-white/5 border-2 border-white/20 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-main/70 transition-colors shadow-lg"
                onClick={() => document.getElementById("profile_upload")?.click()}
              >
                {profileImage ? (
                  <img src={profileImage} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-6 h-6 text-white/40 group-hover:text-main transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path></svg>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] text-white font-bold">Edit</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-1 cursor-pointer" onClick={() => document.getElementById("profile_upload")?.click()}>Photo de Profil <span className="text-white/30 lowercase font-normal">(optionnel)</span></label>
                <p className="text-[10px] text-white/40">Cliquez pour ajouter une photo.</p>
              </div>
              <input
                id="profile_upload" type="file" accept="image/*" className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setProfileImage(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="phone">
                Téléphone
              </label>
              <input
                id="phone"
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                placeholder="06 12 34 56 78"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                placeholder="votre@email.com"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2" htmlFor="password">
                Mot de passe
              </label>
              <input
                id="password"
                className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                placeholder="••••••••"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="relative" ref={dropdownRef}>
              <label className="block text-xs font-bold text-white/70 uppercase tracking-wider mb-2">
                2. Types de Cultures
              </label>

              {/* Selected Plants Tags */}
              {plantTypes.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {plantTypes.map(plant => (
                    <span
                      key={plant}
                      onClick={() => handlePlantToggle(plant)}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-pointer hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-all group"
                    >
                      {plant}
                      <svg className="w-3 h-3 ml-1.5 opacity-60 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </span>
                  ))}
                </div>
              )}

              {/* Search/Select Input */}
              <div className="relative mb-1">
                <input
                  type="text"
                  placeholder={plantTypes.length === 0 ? "Rechercher une culture..." : "Ajouter une autre..."}
                  className="w-full bg-black/50 border border-white/10 rounded-lg pl-4 pr-10 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-main transition-colors"
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  value={searchTerm}
                />

                {/* Visual toggle button inside input */}
                <button
                  type="button"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                >
                  <svg className={`w-5 h-5 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>
              </div>

              {/* Autocomplete Dropdown */}
              {showDropdown && (
                <div className="absolute z-50 left-0 w-full mt-1 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-xl max-h-[250px] overflow-y-auto custom-scrollbar p-2">
                  <div className="grid grid-cols-1 gap-1">
                    {availablePlants.filter(p =>
                      p.toLowerCase().includes(searchTerm.toLowerCase()) && !plantTypes.includes(p)
                    ).length === 0 ? (
                      <div className="text-white/30 text-xs italic p-4 text-center">
                        {availablePlants.length === 0 ? "Chargement..." : "Aucune nouvelle culture trouvée."}
                      </div>
                    ) : (
                      availablePlants
                        .filter(p => p.toLowerCase().includes(searchTerm.toLowerCase()) && !plantTypes.includes(p))
                        .map(plant => (
                          <button
                            key={plant}
                            type="button"
                            onClick={() => {
                              handlePlantToggle(plant);
                              setSearchTerm("");
                              // Keep dropdown open or close? Let's close for cleaner flow
                              // setShownDropdown(false); 
                              // Actually user might want to add multiple. Let's keep it open but clear search if they typed, or focus back.
                            }}
                            className="w-full text-left px-3 py-2 rounded-md text-sm text-white hover:bg-white/10 transition-colors flex items-center justify-between group"
                          >
                            <span>{plant}</span>
                            <span className="text-white/30 text-xs opacity-0 group-hover:opacity-100">+ Ajouter</span>
                          </button>
                        ))
                    )}
                  </div>
                </div>
              )}
              {/* Context helper if no search and dropdown closed */}
              {!searchTerm && !showDropdown && (
                <p className="text-[10px] text-white/30 pl-1">Tapez pour chercher ou cliquez sur la flèche pour voir la liste.</p>
              )}
            </div>
          </div>

          {/* Right Column: Location */}
          <div className="space-y-5 flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-lg">3. Localisation Principale</h3>
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isGeolocating}
                className="flex items-center gap-2 px-3 py-1.5 bg-main/20 hover:bg-main/30 border border-main/50 rounded-lg text-main text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGeolocating ? (
                  <>
                    <span className="w-3 h-3 border-2 border-main/30 border-t-main rounded-full animate-spin"></span>
                    Localisation...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    Ma position actuelle
                  </>
                )}
              </button>
            </div>
            <p className="text-white/50 text-xs">Sélectionnez la localisation approximative de vos parcelles ou utilisez votre position actuelle.</p>

            <div className="h-[400px] w-full bg-[#1a1a1a] rounded-xl overflow-hidden border border-white/10 relative">
              <MapPicker onSelect={(lat, lng) => setLocation({ lat, lng })} initialPosition={location} />
              {/* Overlay for coordinates */}
              {location && (
                <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-sm text-white/70 text-xs p-2 rounded pointer-events-none z-[1000]">
                  Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-2 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-main hover:bg-second text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:-translate-y-1 flex justify-center items-center shadow-lg shadow-main/20"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              ) : (
                "Finaliser l'inscription"
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-white/50">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-main hover:text-second font-bold transition-colors">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}

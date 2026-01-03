"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import axios from "axios";

const MapPicker = dynamic(() => import("@/components/MapPicker"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-[#1a1a1a] animate-pulse rounded-xl" />
});

// Disease prevalence by climate zone (based on location)
const REGIONAL_DISEASES: { [zone: string]: { diseases: string[]; description: string } } = {
  mediterranean: {
    diseases: ["Oïdium", "Mildiou", "Black Rot", "Esca", "Cicadelle", "Acariens", "Thrips"],
    description: "Zone Méditerranéenne - Climat chaud et sec"
  },
  atlantic: {
    diseases: ["Mildiou", "Botrytis", "Septoriose", "Rouille brune", "Tavelure", "Pucerons", "Nématodes"],
    description: "Zone Atlantique - Climat humide océanique"
  },
  continental: {
    diseases: ["Fusariose", "Rouille", "Helminthosporiose", "Piétin-verse", "Sclérotinia", "Altises", "Charançons"],
    description: "Zone Continentale - Hivers froids, étés chauds"
  },
  mountain: {
    diseases: ["Rhynchosporiose", "Rouille jaune", "Pourriture grise", "Oïdium", "Mouches mineuses"],
    description: "Zone Montagnarde - Climat froid et humide"
  },
  oceanic: {
    diseases: ["Septoriose", "Rouille", "Phoma", "Cylindrosporiose", "Mildiou", "Limaces", "Tipules"],
    description: "Zone Océanique Nord - Climat tempéré humide"
  }
};

// Determine climate zone based on coordinates (simplified for France)
function getClimateZone(lat: number, lng: number): string {
  // Mediterranean: South of France (lat < 44, lng > 3)
  if (lat < 44 && lng > 3) return "mediterranean";

  // Atlantic: West coast (lng < 0)
  if (lng < 0) return "atlantic";

  // Mountain: Alps/Pyrenees (high altitude regions approximated)
  if ((lat < 46 && lat > 42 && lng > 5) || (lat < 43 && lng < 1)) return "mountain";

  // Oceanic North: North of France (lat > 48)
  if (lat > 48) return "oceanic";

  // Continental: Eastern France
  return "continental";
}

export default function Form() {
  const [region, setRegion] = useState("");
  const [disease, setDisease] = useState("");
  const [analysisType, setAnalysisType] = useState<"plantes" | "insectes">("plantes");
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [userPlants, setUserPlants] = useState<string[]>([]);
  const [availableDiseases, setAvailableDiseases] = useState<string[]>([]);
  const [regionalDiseases, setRegionalDiseases] = useState<string[]>([]);
  const [climateZone, setClimateZone] = useState<string>("");
  const [cropDiseaseMap, setCropDiseaseMap] = useState<{ [key: string]: string[] }>({});
  const [showMapModal, setShowMapModal] = useState(false);

  // Environmental conditions state
  const [humidity, setHumidity] = useState<number>(50);
  const [temperature, setTemperature] = useState<number>(20);
  const [isManualMode, setIsManualMode] = useState<boolean>(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState<boolean>(false);

  // Fetch weather when location changes (if auto mode)
  useEffect(() => {
    const fetchWeather = async () => {
      if (!userLocation || isManualMode) return;

      setIsLoadingWeather(true);
      try {
        const res = await axios.get(`/api/weather?lat=${userLocation.lat}&lng=${userLocation.lng}`);
        if (res.data.success) {
          setHumidity(res.data.data.humidity);
          setTemperature(res.data.data.temperature);
        }
      } catch (err) {
        console.error("Failed to fetch weather", err);
      } finally {
        setIsLoadingWeather(false);
      }
    };

    fetchWeather();
  }, [userLocation, isManualMode]);

  // Update diseases when location changes
  useEffect(() => {
    if (userLocation) {
      const zone = getClimateZone(userLocation.lat, userLocation.lng);
      setClimateZone(zone);
      const zoneData = REGIONAL_DISEASES[zone];
      if (zoneData) {
        setRegionalDiseases(zoneData.diseases);
      }
    }
  }, [userLocation]);

  // Combine crop diseases + regional diseases
  useEffect(() => {
    let allDiseases: string[] = [];

    // Add crop-based diseases
    if (userPlants.length > 0) {
      userPlants.forEach((type: string) => {
        if (cropDiseaseMap[type]) {
          allDiseases = [...allDiseases, ...cropDiseaseMap[type]];
        }
      });
    }

    // Add regional diseases
    allDiseases = [...allDiseases, ...regionalDiseases];

    // Remove duplicates and sort
    setAvailableDiseases(Array.from(new Set(allDiseases)).sort());
  }, [userPlants, regionalDiseases, cropDiseaseMap]);

  // Fetch Data on Mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        const [userRes, cropsRes] = await Promise.all([
          axios.get("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } }),
          axios.get("/api/crops")
        ]);

        const newDiseaseMap: { [key: string]: string[] } = {};
        if (cropsRes.data.success) {
          cropsRes.data.data.forEach((c: { name: string; diseases: string[] }) => {
            newDiseaseMap[c.name] = c.diseases;
          });
        }
        setCropDiseaseMap(newDiseaseMap);

        if (userRes.data.success) {
          const userData = userRes.data.data;
          const types = userData.plantTypes || [];
          setUserPlants(types);

          if (userData.location && userData.location.lat && userData.location.lng) {
            setUserLocation(userData.location);
          }
        }
      } catch (err) {
        console.error("Failed to load data", err);
        setAvailableDiseases([
          "Mildiou", "Oïdium", "Botrytis", "Rouille", "Fusariose"
        ]);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent, type: "plantes" | "insectes") => {
    e.preventDefault();
    setAnalysisType(type);
    setIsLoading(true);

    try {
      const uploadedImage = localStorage.getItem("uploadedImage");
      if (!uploadedImage) {
        alert("Erreur: Aucune image trouvée. Veuillez recommencer.");
        window.location.href = "/dashboard/upload";
        return;
      }

      const token = localStorage.getItem("token");

      const response = await axios.post("/api/analyze", {
        image: uploadedImage,
        region,
        location: userLocation ? userLocation : { lat: 0, lng: 0 },
        diseaseSuspected: disease,
        analysisType: type
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        window.location.href = `/dashboard/prediction/${response.data.id}`;
      }
    } catch (error) {
      console.error("Analysis Error:", error);
      alert("Une erreur est survenue lors de l'analyse.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl xl:max-w-6xl mx-auto space-y-8 xl:space-y-12 animate-fade-in pb-10 px-4 md:px-8 xl:px-12 pt-10 xl:pt-12">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl xl:text-5xl font-nunito font-black text-white">
          Détails de <span className="text-main">la Parcelle</span>
        </h1>
        <p className="text-white/60 font-merriweather text-sm xl:text-base mt-3 max-w-lg xl:max-w-2xl mx-auto">
          {userPlants.length > 0
            ? `Analyse calibrée pour vos cultures : ${userPlants.join(", ")}`
            : "Veuillez préciser les informations pour l'analyse"}
        </p>
      </div>

      <div className="bg-gray rounded-3xl border border-white/5 p-8 xl:p-12 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-main/5 rounded-full blur-[80px] -z-10 pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-8 xl:space-y-10">
          <div>
            <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider mb-3">
              Nom de la Région / Parcelle
            </label>
            <input
              className="w-full bg-black/30 border border-white/10 rounded-xl px-4 xl:px-6 py-4 xl:py-5 text-white text-sm xl:text-base placeholder-white/30 focus:outline-none focus:border-main transition-colors"
              placeholder="ex: Vignoble Sud"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              required
            />
          </div>

          {/* Location Section */}
          <div className="space-y-3 xl:space-y-4">
            <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider">
              Localisation de la Parcelle
            </label>

            {userLocation ? (
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 xl:p-6">
                <div className="flex items-center justify-between mb-3 xl:mb-4">
                  <div className="flex items-center gap-3 xl:gap-4">
                    <div className="p-2 xl:p-3 bg-green-500/20 rounded-lg">
                      <svg className="w-5 h-5 xl:w-6 xl:h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-sm xl:text-base">Localisation définie</h4>
                      <p className="text-white/50 text-xs xl:text-sm">
                        {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                      </p>
                      {climateZone && REGIONAL_DISEASES[climateZone] && (
                        <p className="text-main text-xs xl:text-sm mt-1 font-medium">
                          📍 {REGIONAL_DISEASES[climateZone].description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Map always visible for modification */}
                <div className="relative h-[200px] xl:h-[300px] rounded-xl overflow-hidden border border-white/10 group">
                  <MapPicker
                    initialPosition={userLocation}
                    onSelect={(lat, lng) => {
                      setUserLocation({ lat, lng });
                    }}
                  />
                  {/* Bouton pour agrandir la carte */}
                  <button
                    type="button"
                    onClick={() => setShowMapModal(true)}
                    className="absolute top-3 right-3 bg-black/70 hover:bg-black/90 backdrop-blur-md text-white p-2.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 z-50 border border-white/20 hover:border-main"
                    title="Agrandir la carte"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[10px] xl:text-xs text-white/30 text-center flex-1">
                    Cliquez sur la carte pour modifier l'emplacement
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowMapModal(true)}
                    className="text-[10px] xl:text-xs text-main hover:text-second transition-colors flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                    Agrandir
                  </button>
                </div>
              </div>
            ) : (
              <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-xl p-4 xl:p-6">
                <div className="flex items-start gap-3 xl:gap-4">
                  <div className="p-2 xl:p-3 bg-yellow-500/20 rounded-lg">
                    <svg className="w-5 h-5 xl:w-6 xl:h-6 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-bold text-sm xl:text-base">Localisation requise</h4>
                    <p className="text-white/60 text-xs xl:text-sm mt-1">
                      Cliquez sur la carte pour définir l'emplacement. Les maladies seront suggérées selon votre zone climatique.
                    </p>
                  </div>
                </div>

                <div className="mt-4 xl:mt-6 relative h-[200px] xl:h-[300px] rounded-xl overflow-hidden border border-white/10 group">
                  <MapPicker
                    initialPosition={null}
                    onSelect={(lat, lng) => {
                      setUserLocation({ lat, lng });
                    }}
                  />
                  {/* Bouton pour agrandir la carte */}
                  <button
                    type="button"
                    onClick={() => setShowMapModal(true)}
                    className="absolute top-3 right-3 bg-black/70 hover:bg-black/90 backdrop-blur-md text-white p-2.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 z-50 border border-white/20 hover:border-main"
                    title="Agrandir la carte"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-center mt-2">
                  <button
                    type="button"
                    onClick={() => setShowMapModal(true)}
                    className="text-[10px] xl:text-xs text-main hover:text-second transition-colors flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                    </svg>
                    Agrandir la carte
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Analysis Type Selection */}
          <div>
            <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider mb-3">
              Type d'Analyse
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setAnalysisType("plantes");
                  console.log("Clic sur Analyse Plantes");
                }}
                className={`p-4 xl:p-5 rounded-xl border transition-all cursor-pointer ${analysisType === "plantes"
                  ? 'bg-[#4CAF50]/20 border-[#4CAF50] text-white shadow-lg'
                  : 'bg-black/20 border-white/10 text-white/60 hover:border-[#4CAF50]/50 hover:text-white'
                  }`}
              >
                <div className="text-center">
                  <div className="text-2xl xl:text-3xl mb-2">🌿</div>
                  <div className="font-bold text-sm xl:text-base">Analyse Plantes</div>
                  <div className="text-xs xl:text-sm opacity-70 mt-1">Maladies fongiques, bactériennes</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAnalysisType("insectes");
                  console.log("Clic sur Analyse Insectes");
                }}
                className={`p-4 xl:p-5 rounded-xl border transition-all cursor-pointer ${analysisType === "insectes"
                  ? 'bg-[#FF9800]/20 border-[#FF9800] text-white shadow-lg'
                  : 'bg-black/20 border-white/10 text-white/60 hover:border-[#FF9800]/50 hover:text-white'
                  }`}
              >
                <div className="text-center">
                  <div className="text-2xl xl:text-3xl mb-2">🐛</div>
                  <div className="font-bold text-sm xl:text-base">Analyse Insectes</div>
                  <div className="text-xs xl:text-sm opacity-70 mt-1">Pucerons, acariens, thrips...</div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider mb-3">
              Maladie ou Ravageur Suspecté
              <span className="text-main ml-2 normal-case font-normal">
                (Maladies + insectes microscopiques)
              </span>
            </label>

            {regionalDiseases.length > 0 && (
              <div className="mb-3 xl:mb-4 flex flex-wrap gap-2 xl:gap-3">
                <span className="text-[10px] xl:text-xs text-white/40 uppercase">Maladies & ravageurs régionaux :</span>
                {regionalDiseases.slice(0, 3).map((d, i) => (
                  <span key={i} className="text-[10px] xl:text-xs bg-main/20 text-main px-2 xl:px-3 py-0.5 xl:py-1 rounded-full">
                    {d}
                  </span>
                ))}
                {regionalDiseases.length > 3 && (
                  <span className="text-[10px] xl:text-xs text-white/30">+{regionalDiseases.length - 3} autres</span>
                )}
              </div>
            )}

            <div className="relative">
              <select
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 xl:px-6 py-4 xl:py-5 text-white text-sm xl:text-base focus:outline-none focus:border-main transition-colors appearance-none cursor-pointer"
                value={disease}
                onChange={(e) => setDisease(e.target.value)}
              >
                <option value="" className="text-gray-500">Sélectionner une maladie...</option>

                {/* Regional diseases group */}
                {regionalDiseases.length > 0 && (
                  <optgroup label="🌍 Maladies & ravageurs de votre région">
                    {regionalDiseases.map((d, i) => (
                      <option key={`reg-${i}`} value={d} className="bg-gray-800">{d}</option>
                    ))}
                  </optgroup>
                )}

                {/* Crop diseases group */}
                {userPlants.length > 0 && availableDiseases.filter(d => !regionalDiseases.includes(d)).length > 0 && (
                  <optgroup label="🌱 Maladies & ravageurs de vos cultures">
                    {availableDiseases.filter(d => !regionalDiseases.includes(d)).map((d, i) => (
                      <option key={`crop-${i}`} value={d} className="bg-gray-800">{d}</option>
                    ))}
                  </optgroup>
                )}

                <option value="Autre" className="bg-gray-800 font-bold">Autre / Je ne sais pas</option>
              </select>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-white/50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
            <p className="text-[10px] xl:text-xs text-white/30 mt-2 pl-1">
              * Inclut la détection des maladies et des ravageurs microscopiques (acariens, nématodes, pucerons...) invisibles à l'œil nu.
            </p>
          </div>

          <div className="pt-2 xl:pt-4">
            <div className="flex items-center justify-between mb-4 xl:mb-5">
              <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider">
                Conditions Environnementales (Sol)
              </label>
              <div className="flex items-center gap-3">
                <span className={`text-xs ${!isManualMode ? 'text-main font-bold' : 'text-white/40'}`}>Auto</span>
                <button
                  type="button"
                  onClick={() => setIsManualMode(!isManualMode)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${isManualMode ? 'bg-main' : 'bg-white/20'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${isManualMode ? 'translate-x-7' : 'translate-x-1'}`}></span>
                </button>
                <span className={`text-xs ${isManualMode ? 'text-main font-bold' : 'text-white/40'}`}>Manuel</span>
              </div>
            </div>

            {!isManualMode && (
              <p className="text-[10px] xl:text-xs text-white/30 mb-3 xl:mb-4 -mt-2">
                📡 Valeurs récupérées automatiquement via météo. Passez en mode manuel pour saisir les mesures des capteurs drone.
              </p>
            )}
            {isManualMode && (
              <p className="text-[10px] xl:text-xs text-main mb-3 xl:mb-4 -mt-2">
                ✏️ Mode manuel activé - Saisissez les valeurs mesurées par les capteurs du drone.
              </p>
            )}

            <div className="grid grid-cols-2 gap-4 xl:gap-6">
              <div className={`bg-black/20 p-4 xl:p-6 rounded-xl border transition-all ${isManualMode ? 'border-main/50' : 'border-white/5'}`}>
                <span className="block text-xs xl:text-sm text-white/40 mb-2 xl:mb-3 uppercase tracking-wide">Humidité du Sol</span>
                {isManualMode ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={humidity}
                      onChange={(e) => setHumidity(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 xl:px-4 py-2 xl:py-3 text-2xl xl:text-3xl font-bold text-white text-center focus:outline-none focus:border-main"
                    />
                    <span className="text-white/50 font-bold text-lg xl:text-xl">%</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1">
                    {isLoadingWeather ? (
                      <span className="w-5 h-5 xl:w-6 xl:h-6 border-2 border-main/30 border-t-main rounded-full animate-spin"></span>
                    ) : (
                      <span className="font-bold text-2xl xl:text-3xl text-white">{humidity}%</span>
                    )}
                  </div>
                )}
              </div>

              <div className={`bg-black/20 p-4 xl:p-6 rounded-xl border transition-all ${isManualMode ? 'border-main/50' : 'border-white/5'}`}>
                <span className="block text-xs xl:text-sm text-white/40 mb-2 xl:mb-3 uppercase tracking-wide">Température du Sol</span>
                {isManualMode ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="-20"
                      max="60"
                      value={temperature}
                      onChange={(e) => setTemperature(Math.min(60, Math.max(-20, parseInt(e.target.value) || 0)))}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 xl:px-4 py-2 xl:py-3 text-2xl xl:text-3xl font-bold text-white text-center focus:outline-none focus:border-main"
                    />
                    <span className="text-white/50 font-bold text-lg xl:text-xl">°C</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1">
                    {isLoadingWeather ? (
                      <span className="w-5 h-5 xl:w-6 xl:h-6 border-2 border-main/30 border-t-main rounded-full animate-spin"></span>
                    ) : (
                      <span className="font-bold text-2xl xl:text-3xl text-white">{temperature}°C</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 xl:pt-8">
            <div className="flex gap-4">
              <button
                type="button" // Use type button to prevent default submission
                disabled={isLoading || !userLocation || !region}
                onClick={(e) => handleSubmit(e as unknown as React.FormEvent, "plantes")}
                className={`
                  w-1/2 py-5 xl:py-6 rounded-xl font-bold text-lg xl:text-xl text-white transition-all duration-300 flex justify-center items-center gap-3
                  ${isLoading || !userLocation || !region ? 'bg-white/10 cursor-not-allowed opacity-50' : 'bg-[#4CAF50] hover:bg-[#45a049] shadow-xl shadow-[#4CAF50]/20 hover:shadow-[#4CAF50]/40 transform hover:-translate-y-1'}
              `}
              >
                {isLoading && analysisType === "plantes" ? (
                  <>
                    <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>Analyse...</span>
                  </>
                ) : (
                  <>
                    <span>🌿 Analyse Plantes</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isLoading || !userLocation || !region}
                onClick={(e) => handleSubmit(e as unknown as React.FormEvent, "insectes")}
                className={`
                  w-1/2 py-5 xl:py-6 rounded-xl font-bold text-lg xl:text-xl text-white transition-all duration-300 flex justify-center items-center gap-3
                  ${isLoading || !userLocation || !region ? 'bg-white/10 cursor-not-allowed opacity-50' : 'bg-[#FF9800] hover:bg-[#F57C00] shadow-xl shadow-[#FF9800]/20 hover:shadow-[#FF9800]/40 transform hover:-translate-y-1'}
              `}
              >
                {isLoading && analysisType === "insectes" ? (
                  <>
                    <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>Analyse...</span>
                  </>
                ) : (
                  <>
                    <span>🐛 Analyse Insectes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Modal pour la carte agrandie */}
      {showMapModal && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowMapModal(false)}
        >
          <div
            className="bg-gray rounded-2xl border border-white/10 max-w-6xl w-full h-[90vh] shadow-2xl animate-scale-in overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header du modal */}
            <div className="p-4 xl:p-6 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-xl xl:text-2xl font-bold text-white flex items-center gap-2">
                  <svg className="w-6 h-6 text-main" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Sélectionner la Localisation
                </h3>
                {userLocation && (
                  <p className="text-white/60 text-sm mt-1 font-mono">
                    {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
                  </p>
                )}
              </div>
              <button
                onClick={() => setShowMapModal(false)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                title="Fermer"
              >
                <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Carte agrandie */}
            <div className="flex-1 relative min-h-0">
              <div className="absolute inset-0">
                <MapPicker
                  initialPosition={userLocation}
                  onSelect={(lat, lng) => {
                    setUserLocation({ lat, lng });
                  }}
                />
              </div>
            </div>

            {/* Footer avec instructions */}
            <div className="p-4 xl:p-6 border-t border-white/10 bg-black/20">
              <div className="flex items-center justify-between">
                <p className="text-white/60 text-sm">
                  Cliquez sur la carte pour définir ou modifier l'emplacement de votre parcelle
                </p>
                <button
                  onClick={() => setShowMapModal(false)}
                  className="bg-main hover:bg-second text-white px-6 py-2.5 rounded-lg font-bold transition-colors"
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes scale-in {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}


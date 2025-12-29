"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface AffectedZone { x: number; y: number; radius: number; }
interface WeatherData { temperature: number; humidity: number; windSpeed: number; windDirection: string; description: string; }

interface PredictionData {
  _id: string;
  image: string;
  yoloImage?: string; 
  region: string;
  createdAt: string;
  location: { lat: number; lng: number };
  diseaseSuspected?: string;
  result: {
    disease: string;
    confidence: number;
    severity: string;
    status: string;
    affectedSurface: number;
    affectedZones?: AffectedZone[];
    weather?: WeatherData;
  }
}

const TREATMENTS: { [key: string]: { products: string[]; method: string; timing: string; prevention: string } } = {
  "Mildiou": { products: ["Bouillie bordelaise", "Mancozèbe"], method: "Pulvérisation foliaire", timing: "Tous les 7-10 jours", prevention: "Améliorer circulation d'air" },
  "Oïdium": { products: ["Soufre micronisé", "Myclobutanil"], method: "Pulvérisation préventive", timing: "Tôt le matin", prevention: "Tailler pour aérer" },
  "Rouille": { products: ["Tébuconazole", "Propiconazole"], method: "Traitement systémique", timing: "Répéter après 14 jours", prevention: "Rotation des cultures" },
  "Acariens": { products: ["Acaricide", "Huile de neem"], method: "Pulvérisation fine dessous feuilles", timing: "2-3 applications / 7 jours", prevention: "Maintenir humidité" },
  "Pucerons": { products: ["Savon noir", "Pyréthrines"], method: "Pulvérisation directe", timing: "Renouveler après 5-7 jours", prevention: "Favoriser coccinelles" },
  "Thrips": { products: ["Spinosad", "Huile de neem"], method: "Pulvérisation intégrale", timing: "Tous les 5-7 jours", prevention: "Pièges chromatiques bleus" },
  "Nématodes": { products: ["Nématicides bio", "Tagètes"], method: "Application au sol", timing: "Début de saison", prevention: "Solarisation du sol" },
  "default": { products: ["Consulter conseiller"], method: "Diagnostic précis requis", timing: "Agir rapidement", prevention: "Surveillance régulière" }
};

export default function PredictionResult({ params }: { params: { id: string } }) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PredictionData | null>(null);
  const [imageSource, setImageSource] = useState<string>("smartphone"); // Default to smartphone

  const isHealthy = data?.result.status === "Sain";
  const treatment = data ? (TREATMENTS[data.result.disease] || TREATMENTS["default"]) : null;

  const getSeverityColor = (s: string) => {
    if (s === "Élevée") return { bg: "bg-red-500", text: "text-red-500" };
    if (s === "Modérée") return { bg: "bg-orange-500", text: "text-orange-500" };
    if (s === "Légère") return { bg: "bg-yellow-500", text: "text-yellow-500" };
    return { bg: "bg-green-500", text: "text-green-500" };
  };

  const getSpreadRate = () => {
    if (!data || isHealthy) return 0;
    const h = data.result.weather?.humidity || 50;
    let rate = data.result.severity === "Élevée" ? 8 : data.result.severity === "Modérée" ? 4 : 2;
    if (h > 70) rate *= 1.5;
    return Math.round(rate);
  };

  const getYieldLoss = () => {
    if (!data || isHealthy) return 0;
    const surface = data.result.affectedSurface || 0;
    const mult = data.result.severity === "Élevée" ? 0.8 : data.result.severity === "Modérée" ? 0.5 : 0.2;
    return Math.round(surface * mult);
  };

  const severity = getSeverityColor(data?.result.severity || "Nulle");
  const spreadRate = getSpreadRate();
  const yieldLoss = getYieldLoss();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        
        // Récupération des données de la prediction
        const res = await axios.get(`/api/predictions/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
  
        if (res.data.success) {
          setData(res.data.data);
  
          // Vérifier la source de l'image
          const source = localStorage.getItem("imageSource") || "smartphone";
          setImageSource(source);
  
          // Appeler YOLO pour annoter l'image
          if (res.data.data.image) {
            handleYoloPrediction(res.data.data.image);
          }
        }
      } catch (err) {
        console.error("Erreur de chargement :", err);
        alert("Erreur de chargement");
      } finally {
        setLoading(false);
      }
    };
  
    fetchData();
  }, [params.id]);
  
  // Fonction YOLO réutilisable
  const handleYoloPrediction = async (imageUrl: string) => {
    try {
      const res = await axios.post("http://127.0.0.1:5000/predict", { image: imageUrl });
      if (res.data.annotatedImage) {
        setData(prev => prev ? { ...prev, yoloImage: res.data.annotatedImage } : null);
      } else {
        console.warn("Aucune image annotée retournée par YOLO");
      }
    } catch (err) {
      console.error("Erreur YOLO:", err);
    }
  };
  
  

  useEffect(() => {
    if (data?.image) {
      handleYoloPrediction(data.image); // Appelle ton modèle YOLO
    }
  }, [data?.image]);
  
  

  // Get zone severity based on confidence and position
  const getZoneSeverity = (zone: AffectedZone, index: number) => {
    if (isHealthy) return "ok";
    const confidence = data?.result.confidence || 0;
    const severity = data?.result.severity || "";
    
    // Simulate different severity zones
    if (severity === "Élevée" || confidence >= 90) return "critical";
    if (severity === "Modérée" || confidence >= 75) return "stress";
    return "ok";
  };

  const getZoneColor = (severity: string) => {
    switch(severity) {
      case "critical": return { 
        border: "#EF4444", // Rouge professionnel
        accent: "#DC2626",
        bg: "rgba(239, 68, 68, 0.12)", 
        text: "CRITIQUE",
        textColor: "#FFFFFF",
        labelBg: "rgba(239, 68, 68, 0.95)"
      };
      case "stress": return { 
        border: "#F59E0B", // Orange/Amber professionnel
        accent: "#D97706",
        bg: "rgba(245, 158, 11, 0.12)", 
        text: "STRESS",
        textColor: "#FFFFFF",
        labelBg: "rgba(245, 158, 11, 0.95)"
      };
      case "ok": return { 
        border: "#10B981", 
        accent: "#059669",
        bg: "rgba(16, 185, 129, 0.1)", 
        text: "OK",
        textColor: "#FFFFFF",
        labelBg: "rgba(16, 185, 129, 0.9)"
      };
      default: return { 
        border: "#10B981", 
        accent: "#059669",
        bg: "rgba(16, 185, 129, 0.1)", 
        text: "OK",
        textColor: "#FFFFFF",
        labelBg: "rgba(16, 185, 129, 0.9)"
      };
    }
  };

  const handleExportPDF = async () => {
    if (!data) {
      alert("Aucune donnée à exporter");
      return;
    }
    
    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });
      
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 15;
      let yPos = margin;
      
      // Couleurs modernes
      const primaryColor = [81, 176, 84]; // #51b054 (vert DronIA)
      const secondaryColor = [174, 86, 63]; // #ae563f
      const dangerColor = [239, 68, 68]; // #EF4444 (rouge)
      const warningColor = [245, 158, 11]; // #F59E0B (orange)
      const successColor = [16, 185, 129]; // #10B981 (vert)
      const darkGray = [31, 31, 37]; // #1f1f25
      const lightGray = [245, 245, 245]; // #F5F5F5
      
      // Fonction pour ajouter une nouvelle page si nécessaire
      const checkPageBreak = (requiredHeight: number) => {
        if (yPos + requiredHeight > pageHeight - margin - 20) {
          pdf.addPage();
          yPos = margin;
          return true;
        }
        return false;
      };
      
      // Fonction pour dessiner une carte avec fond coloré
      const drawCard = (x: number, y: number, width: number, height: number, color: number[], title?: string) => {
        // Fond de la carte
        pdf.setFillColor(color[0], color[1], color[2]);
        pdf.roundedRect(x, y, width, height, 3, 3, "F");
        
        // Bordure subtile
        pdf.setDrawColor(200, 200, 200);
        pdf.setLineWidth(0.1);
        pdf.roundedRect(x, y, width, height, 3, 3, "D");
        
        // Titre si fourni
        if (title) {
          pdf.setFontSize(11);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(255, 255, 255);
          pdf.text(title, x + 5, y + 7);
        }
      };
      
      // En-tête avec bande colorée
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      pdf.rect(0, 0, pageWidth, 25, "F");
      
      // Logo/Titre
      pdf.setFontSize(24);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(255, 255, 255);
      pdf.text("DronIA", margin, 18);
      
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "normal");
      pdf.text("Rapport d'Analyse Agricole", pageWidth - margin, 18, { align: "right" });
      
      yPos = 35;
      
      // Informations de base dans une carte
      checkPageBreak(25);
      drawCard(margin, yPos, pageWidth - 2 * margin, 22, lightGray);
      
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(100, 100, 100);
      pdf.text("INFORMATIONS DE BASE", margin + 5, yPos + 6);
      
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
      pdf.text(`📍 ${data.region || "N/A"}`, margin + 5, yPos + 12);
      
      if (data.createdAt) {
        const date = new Date(data.createdAt);
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(120, 120, 120);
        pdf.text(`📅 ${date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, margin + 5, yPos + 17);
        pdf.text(`🕐 ${date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`, margin + 60, yPos + 17);
      }
      
      if (data.location) {
        pdf.text(`🌍 ${data.location.lat.toFixed(4)}, ${data.location.lng.toFixed(4)}`, margin + 100, yPos + 17);
      }
      
      yPos += 30;
      
      // Résultats de l'analyse - Carte avec couleur selon le statut
      checkPageBreak(35);
      const status = data.result.status;
      const isHealthy = status === "Sain";
      const statusColor = isHealthy ? successColor : (data.result.severity === "Élevée" ? dangerColor : warningColor);
      
      drawCard(margin, yPos, pageWidth - 2 * margin, 30, statusColor, "RÉSULTATS DE L'ANALYSE");
      
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(255, 255, 255);
      pdf.text(isHealthy ? "✅ Parcelle Saine" : `⚠️ ${data.result.disease}`, margin + 5, yPos + 15);
      
      if (!isHealthy) {
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        pdf.text(`Confiance: ${data.result.confidence}%`, margin + 5, yPos + 21);
        pdf.text(`Sévérité: ${data.result.severity}`, margin + 50, yPos + 21);
        pdf.text(`Surface: ${data.result.affectedSurface}%`, margin + 100, yPos + 21);
        
        if (data.result.affectedZones && data.result.affectedZones.length > 0) {
          pdf.text(`Zones: ${data.result.affectedZones.length}`, margin + 150, yPos + 21);
        }
      }
      
      yPos += 38;
      
      // Image si disponible
      if (data.image) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          
          await new Promise((resolve) => {
            img.onload = () => {
              try {
                checkPageBreak(70);
                
                // Titre de section
                pdf.setFontSize(12);
                pdf.setFont("helvetica", "bold");
                pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
                pdf.text("📸 Image de la Parcelle", margin, yPos);
                yPos += 8;
                
                // Bordure autour de l'image
                const imgWidth = pageWidth - 2 * margin;
                const imgHeight = Math.min((img.height * imgWidth) / img.width, 60);
                
                pdf.setDrawColor(200, 200, 200);
                pdf.setLineWidth(0.5);
                pdf.roundedRect(margin, yPos, imgWidth, imgHeight, 2, 2, "D");
                
                pdf.addImage(img, "JPEG", margin + 1, yPos + 1, imgWidth - 2, imgHeight - 2);
                yPos += imgHeight + 8;
                resolve(null);
              } catch (err) {
                console.warn("Impossible d'ajouter l'image:", err);
                resolve(null);
              }
            };
            img.onerror = () => {
              console.warn("Erreur de chargement de l'image");
              resolve(null);
            };
            img.src = data.image;
            setTimeout(() => resolve(null), 5000);
          });
        } catch (err) {
          console.warn("Erreur lors de l'ajout de l'image:", err);
        }
      }
      
      // Traitements recommandés
      if (!isHealthy && treatment) {
        checkPageBreak(50);
        drawCard(margin, yPos, pageWidth - 2 * margin, 45, [240, 248, 255], "💊 TRAITEMENTS RECOMMANDÉS");
        
        let treatmentY = yPos + 10;
        
        if (treatment.products && treatment.products.length > 0) {
          pdf.setFontSize(10);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
          pdf.text("Produits:", margin + 5, treatmentY);
          treatmentY += 6;
          
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "normal");
          pdf.setTextColor(80, 80, 80);
          treatment.products.forEach((product: string) => {
            pdf.text(`✓ ${product}`, margin + 8, treatmentY);
            treatmentY += 5;
          });
        }
        
        if (treatment.method) {
          treatmentY += 2;
          pdf.setFontSize(10);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
          pdf.text("Méthode:", margin + 5, treatmentY);
          treatmentY += 6;
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "normal");
          pdf.setTextColor(80, 80, 80);
          const methodLines = pdf.splitTextToSize(treatment.method, pageWidth - 2 * margin - 10);
          pdf.text(methodLines, margin + 8, treatmentY);
          treatmentY += methodLines.length * 5;
        }
        
        if (treatment.timing) {
          treatmentY += 2;
          pdf.setFontSize(10);
          pdf.setFont("helvetica", "bold");
          pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
          pdf.text("Fréquence:", margin + 5, treatmentY);
          treatmentY += 6;
          pdf.setFontSize(9);
          pdf.setFont("helvetica", "normal");
          pdf.setTextColor(80, 80, 80);
          pdf.text(treatment.timing, margin + 8, treatmentY);
        }
        
        yPos += 50;
      }
      
      // Météo si disponible
      if (data.result.weather) {
        checkPageBreak(35);
        drawCard(margin, yPos, pageWidth - 2 * margin, 30, [240, 248, 255], "🌤️ CONDITIONS MÉTÉOROLOGIQUES");
        
        pdf.setFontSize(9);
        pdf.setFont("helvetica", "normal");
        pdf.setTextColor(80, 80, 80);
        
        const weatherY = yPos + 10;
        pdf.text(`🌡️ Température: ${data.result.weather.temperature}°C`, margin + 5, weatherY);
        pdf.text(`💧 Humidité: ${data.result.weather.humidity}%`, margin + 60, weatherY);
        pdf.text(`💨 Vent: ${data.result.weather.windSpeed} km/h ${data.result.weather.windDirection}`, margin + 120, weatherY);
        
        pdf.text(`📝 ${data.result.weather.description}`, margin + 5, weatherY + 8);
        
        yPos += 35;
      }
      
      // Pied de page avec design moderne
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        
        // Ligne de séparation
        pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        pdf.setLineWidth(0.5);
        pdf.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);
        
        // Numéro de page
        pdf.setFontSize(9);
        pdf.setTextColor(150, 150, 150);
        pdf.text(
          `Page ${i} sur ${totalPages} • DronIA - Rapport d'Analyse`,
          pageWidth / 2,
          pageHeight - 10,
          { align: "center" }
        );
      }
      
      // Sauvegarder le PDF
      pdf.save(`dronia-${data.region || 'rapport'}.pdf`);
    } catch (error) {
      console.error("Erreur export PDF:", error);
      alert("Erreur lors de l'export PDF: " + (error as Error).message);
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 border-main border-t-transparent rounded-full animate-spin"></div>
      <p className="text-white/60 mt-4">Analyse en cours...</p>
    </div>
  );

  return (
    <div id="prediction-content" className="max-w-[1800px] mx-auto animate-fade-in p-4 lg:p-6 bg-[#101113]">
      {/* Header compact */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6 animate-slide-in-up">
        <div>
          <h1 className="text-2xl lg:text-3xl xl:text-4xl font-nunito font-black text-white">
            Analyse: <span className="text-main animate-fade-in-scale">{data?.region}</span>
          </h1>
          <p className="text-white/50 text-sm lg:text-base">
            {data?.createdAt && new Date(data.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleExportPDF} 
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            PDF
          </button>
          <Link 
            href="/dashboard" 
            className="bg-main hover:bg-second text-white px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 hover:scale-105 active:scale-95 hover:shadow-lg hover:shadow-main/30"
          >
            Terminer
          </Link>
        </div>
      </div>

      {/* Status Banner - Compact */}
      <div className={`rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4 transition-all duration-500 animate-slide-in-up ${isHealthy ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`} style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full transition-all duration-300 hover:scale-110 ${isHealthy ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
            {isHealthy ? (
              <svg className="w-8 h-8 text-green-500 animate-scale-in" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            ) : (
              <svg className="w-8 h-8 text-red-500 animate-scale-in" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            )}
          </div>
          <div>
            <h2 className={`text-xl lg:text-2xl font-bold transition-colors duration-300 ${isHealthy ? 'text-green-500' : 'text-red-500'}`}>
              {isHealthy ? '✅ Parcelle Saine' : `⚠️ ${data?.result.disease}`}
            </h2>
            <p className="text-white/60 text-sm">
              {isHealthy ? 'Aucune anomalie détectée' : `Sévérité ${data?.result.severity} • ${data?.result.affectedSurface}% affecté`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-center transition-all duration-300 hover:scale-110">
            <span className={`text-3xl lg:text-4xl font-black transition-all duration-500 ${isHealthy ? 'text-green-500' : 'text-red-500'}`} style={{ animation: 'fadeInScale 0.8s ease-out' }}>{data?.result.confidence}%</span>
            <p className="text-white/40 text-xs">Confiance</p>
          </div>
        </div>
      </div>

      {/* Main Grid - 4 Columns on XL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">

        {/* Image - Spans 2 cols */}
        <div className="lg:col-span-2 xl:col-span-2 bg-gray rounded-xl border border-white/5 overflow-hidden relative animate-scale-in transition-all duration-300 hover:border-white/10 hover:shadow-xl" style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          {!isHealthy && (
            <div className="absolute top-3 left-3 z-10 bg-black/70 backdrop-blur px-2 py-1 rounded-full text-xs text-white flex items-center gap-1 animate-slide-in-right">
              <span className={`w-2 h-2 rounded-full ${severity.bg} animate-pulse`}></span>
              {data?.result.affectedZones?.length || 0} zone(s)
            </div>
          )}
          <div className="aspect-[16/10] bg-[#2a2a2a] relative overflow-hidden group">
            {data?.image && (
              <img 
              src={data.yoloImage || data.image}
              alt="Détection YOLO"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            
            )}
            {data && (
  <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur px-4 py-2 rounded-lg text-white text-sm shadow-lg">
    <p className="font-bold">
      🧠 IA : {data.result.disease}
    </p>
    <p className="text-xs text-white/80">
      Confiance : {data.result.confidence}% • Sévérité : {data.result.severity}
    </p>
  </div>
)}

            
            {/* Animated Bounding Boxes for Detection Zones */}
            {!isHealthy && data?.result.affectedZones?.map((z, i) => {
              const zoneSeverity = getZoneSeverity(z, i);
              const zoneColor = getZoneColor(zoneSeverity);
              const isCritical = zoneSeverity === "critical";
              const isStress = zoneSeverity === "stress";
              const isAlert = isCritical || isStress;
              
              // Convert radius to width/height for bounding box
              const boxWidth = z.radius * 2;
              const boxHeight = z.radius * 2;
              const animationDelay = i * 0.2;
              
              return (
                <div 
                  key={i} 
                  className="absolute z-10" 
                  style={{ 
                    top: `${z.y}%`, 
                    left: `${z.x}%`, 
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  {/* Background overlay with fade in */}
                  <div 
                    className="absolute"
                    style={{ 
                      width: `${boxWidth}%`, 
                      height: `${boxHeight}%`,
                      backgroundColor: zoneColor.bg,
                      borderRadius: '4px',
                      transform: 'translate(-50%, -50%)',
                      top: '50%',
                      left: '50%',
                      animation: `fadeIn 0.5s ease-out ${animationDelay}s forwards`,
                      opacity: 0
                    }}
                  />
                  
                  {/* Main bounding box with animated border drawing */}
                  <div 
                    className="absolute"
                    style={{ 
                      width: `${boxWidth}%`, 
                      height: `${boxHeight}%`,
                      border: `${isAlert ? '3px' : '2px'} solid ${zoneColor.border}`,
                      borderRadius: '4px',
                      transform: 'translate(-50%, -50%)',
                      top: '50%',
                      left: '50%',
                      boxShadow: isAlert 
                        ? `0 0 0 1px ${zoneColor.border}50, 0 0 15px ${zoneColor.border}30, 0 0 30px ${zoneColor.border}15`
                        : `0 0 0 1px ${zoneColor.border}30, 0 0 10px ${zoneColor.border}20`,
                      animation: `drawBorder 0.8s ease-out ${animationDelay}s forwards`,
                      clipPath: 'inset(100% 0 0 0)'
                    }}
                  />
                  
                  {/* Animated corner markers - appear sequentially */}
                  <div 
                    className="absolute"
                    style={{ 
                      top: '-4px', 
                      left: '-4px',
                      width: '20px',
                      height: '20px',
                      borderTop: `3px solid ${zoneColor.border}`,
                      borderLeft: `3px solid ${zoneColor.border}`,
                      borderRadius: '2px 0 0 0',
                      animation: `fadeIn 0.3s ease-out ${animationDelay + 0.1}s forwards`,
                      opacity: 0
                    }} 
                  />
                  <div 
                    className="absolute"
                    style={{ 
                      top: '-4px', 
                      right: '-4px',
                      width: '20px',
                      height: '20px',
                      borderTop: `3px solid ${zoneColor.border}`,
                      borderRight: `3px solid ${zoneColor.border}`,
                      borderRadius: '0 2px 0 0',
                      animation: `fadeIn 0.3s ease-out ${animationDelay + 0.2}s forwards`,
                      opacity: 0
                    }} 
                  />
                  <div 
                    className="absolute"
                    style={{ 
                      bottom: '-4px', 
                      left: '-4px',
                      width: '20px',
                      height: '20px',
                      borderBottom: `3px solid ${zoneColor.border}`,
                      borderLeft: `3px solid ${zoneColor.border}`,
                      borderRadius: '0 0 0 2px',
                      animation: `fadeIn 0.3s ease-out ${animationDelay + 0.3}s forwards`,
                      opacity: 0
                    }} 
                  />
                  <div 
                    className="absolute"
                    style={{ 
                      bottom: '-4px', 
                      right: '-4px',
                      width: '20px',
                      height: '20px',
                      borderBottom: `3px solid ${zoneColor.border}`,
                      borderRight: `3px solid ${zoneColor.border}`,
                      borderRadius: '0 0 2px 0',
                      animation: `fadeIn 0.3s ease-out ${animationDelay + 0.4}s forwards`,
                      opacity: 0
                    }} 
                  />
                  
                  {/* Scanning line effect for alerts - continuous animation */}
                  {isAlert && (
                    <div 
                      className="absolute overflow-hidden pointer-events-none"
                      style={{ 
                        width: `${boxWidth}%`, 
                        height: `${boxHeight}%`,
                        borderRadius: '4px',
                        transform: 'translate(-50%, -50%)',
                        top: '50%',
                        left: '50%'
                      }}
                    >
                      <div 
                        className="absolute w-full h-0.5"
                        style={{ 
                          background: `linear-gradient(90deg, transparent, ${zoneColor.border}90, ${zoneColor.border}, ${zoneColor.border}90, transparent)`,
                          animation: `scanLine 2s ease-in-out infinite`,
                          animationDelay: `${animationDelay + 0.8}s`,
                          top: '0%'
                        }}
                      />
                    </div>
                  )}
                  
                  {/* Label with fade in up animation */}
                  <div 
                    className="absolute whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold shadow-xl"
                    style={{ 
                      backgroundColor: zoneColor.labelBg,
                      color: zoneColor.textColor,
                      border: `2px solid ${zoneColor.accent}`,
                      top: `${boxHeight / 2 + 12}%`,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      letterSpacing: '0.5px',
                      fontSize: '12px',
                      zIndex: 20,
                      boxShadow: `0 4px 12px rgba(0,0,0,0.5), 0 0 10px ${zoneColor.border}50`,
                      animation: `fadeInUp 0.4s ease-out ${animationDelay + 0.6}s forwards`,
                      opacity: 0
                    }}
                  >
                    <span className="flex items-center gap-2">
                      {isCritical && <span className="text-sm animate-pulse">⚠</span>}
                      {isStress && <span className="text-sm">⚡</span>}
                      <span>{zoneColor.text}</span>
                    </span>
                  </div>
                  
                  {/* Center indicator dot - appears last */}
                  <div 
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full"
                    style={{ 
                      backgroundColor: zoneColor.border,
                      boxShadow: `0 0 10px ${zoneColor.border}, 0 0 20px ${zoneColor.border}50`,
                      animation: `fadeIn 0.3s ease-out ${animationDelay + 0.7}s forwards, pulse 2s ease-in-out infinite ${animationDelay + 1}s`,
                      opacity: 0
                    }}
                  />
                </div>
              );
            })}
            
            {isHealthy && (
              <div className="absolute inset-0 bg-green-500/10 flex items-center justify-center">
                <span className="bg-black/60 px-4 py-2 rounded-full text-green-500 font-bold text-sm">✓ Saine</span>
              </div>
            )}
          </div>
          <div className="p-3 xl:p-4 flex justify-between items-center text-xs xl:text-sm text-white/50 bg-black/20">
            <span className="font-semibold">{imageSource === "smartphone" ? "📱 Analyse Smartphone" : "📹 Analyse Drone"}</span>
            <div className="flex gap-3 xl:gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#4CAF50] border border-[#4CAF50]/50"></div>
                <span className="font-medium">OK</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#EAB308] border border-[#EAB308]/50"></div>
                <span className="font-medium">Stress</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#EF4444] border border-[#EF4444]/50 animate-pulse"></div>
                <span className="font-medium">Critique</span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics - 4 cards in 2x2 grid */}
        <div className="xl:col-span-2 grid grid-cols-2 gap-3">
          {/* Surface */}
          <div className="bg-gray rounded-xl border border-white/5 p-4 flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 hover:border-white/20 hover:shadow-lg animate-scale-in" style={{ animationDelay: '0.3s', animationFillMode: 'both' }}>
            <div className={`text-3xl lg:text-4xl font-black transition-all duration-500 ${isHealthy ? 'text-green-500' : severity.text}`} style={{ animation: 'fadeInScale 0.8s ease-out' }}>{data?.result.affectedSurface || 0}%</div>
            <p className="text-white/50 text-sm mt-1">Surface Affectée</p>
            <div className="w-full bg-white/10 rounded-full h-2 mt-2 overflow-hidden">
              <div 
                className={`${severity.bg} h-2 rounded-full transition-all duration-1000 ease-out relative`} 
                style={{ width: `${data?.result.affectedSurface || 0}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
              </div>
            </div>
          </div>

          {/* Yield Loss Estimate */}
          <div className="bg-gray rounded-xl border border-white/5 p-4 flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 hover:border-white/20 hover:shadow-lg animate-scale-in" style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
            <div className={`text-3xl lg:text-4xl font-black transition-all duration-500 ${isHealthy ? 'text-green-500' : 'text-orange-500'}`} style={{ animation: 'fadeInScale 0.8s ease-out' }}>{yieldLoss}%</div>
            <p className="text-white/50 text-sm mt-1">Perte Rendement Est.</p>
            <p className="text-white/30 text-xs mt-1">{isHealthy ? 'Aucune perte' : 'Si non traité'}</p>
          </div>

          {/* Spread Rate */}
          <div className="bg-gray rounded-xl border border-white/5 p-4 flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 hover:border-white/20 hover:shadow-lg animate-scale-in" style={{ animationDelay: '0.5s', animationFillMode: 'both' }}>
            <div className={`text-3xl lg:text-4xl font-black transition-all duration-500 ${isHealthy ? 'text-green-500' : 'text-yellow-500'}`} style={{ animation: 'fadeInScale 0.8s ease-out' }}>+{spreadRate}%</div>
            <p className="text-white/50 text-sm mt-1">Propagation/Jour</p>
            <p className="text-white/30 text-xs mt-1">{isHealthy ? 'N/A' : 'Estimation IA'}</p>
          </div>

          {/* Zones Count */}
          <div className="bg-gray rounded-xl border border-white/5 p-4 flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-105 hover:border-white/20 hover:shadow-lg animate-scale-in" style={{ animationDelay: '0.6s', animationFillMode: 'both' }}>
            <div className={`text-3xl lg:text-4xl font-black transition-all duration-500 ${isHealthy ? 'text-green-500' : severity.text}`} style={{ animation: 'fadeInScale 0.8s ease-out' }}>{data?.result.affectedZones?.length || 0}</div>
            <p className="text-white/50 text-sm mt-1">Foyers Détectés</p>
            <p className="text-white/30 text-xs mt-1">{isHealthy ? 'Parcelle saine' : 'Zones à traiter'}</p>
          </div>
        </div>

        {/* Treatment Recommendations */}
        {!isHealthy && treatment && (
          <div className="lg:col-span-2 bg-gray rounded-xl border border-white/5 p-4 lg:p-5 transition-all duration-300 hover:border-white/10 hover:shadow-xl animate-slide-in-up" style={{ animationDelay: '0.7s', animationFillMode: 'both' }}>
            <h3 className="text-lg lg:text-xl font-bold text-white mb-4 flex items-center gap-2">
              💊 Plan de Traitement - {data?.result.disease}
            </h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
                <p className="text-main text-xs font-bold mb-1">PRODUITS</p>
                {treatment.products.map((p, i) => <p key={i} className="text-white text-sm">• {p}</p>)}
              </div>
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '0.9s', animationFillMode: 'both' }}>
                <p className="text-main text-xs font-bold mb-1">MÉTHODE</p>
                <p className="text-white text-sm">{treatment.method}</p>
              </div>
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '1s', animationFillMode: 'both' }}>
                <p className="text-main text-xs font-bold mb-1">TIMING</p>
                <p className="text-white text-sm">{treatment.timing}</p>
              </div>
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '1.1s', animationFillMode: 'both' }}>
                <p className="text-emerald-500 text-xs font-bold mb-1">PRÉVENTION</p>
                <p className="text-white text-sm">{treatment.prevention}</p>
              </div>
            </div>

            {/* Urgency Banner */}
            <div className={`mt-4 p-3 rounded-lg border-l-4 transition-all duration-300 animate-slide-in-right ${data?.result.severity === "Élevée" ? 'bg-red-500/10 border-red-500' : data?.result.severity === "Modérée" ? 'bg-orange-500/10 border-orange-500' : 'bg-yellow-500/10 border-yellow-500'}`} style={{ animationDelay: '1.2s', animationFillMode: 'both' }}>
              <p className={`font-bold ${severity.text} flex items-center gap-2`}>
                <span className="animate-pulse">{data?.result.severity === "Élevée" ? '🚨' : data?.result.severity === "Modérée" ? '⚠️' : '💡'}</span>
                {data?.result.severity === "Élevée" ? 'Intervention sous 24-48h' : data?.result.severity === "Modérée" ? 'Traiter sous 7 jours' : 'Surveillance recommandée'}
              </p>
              <p className="text-white/60 text-sm mt-1">Économie potentielle: traitement ciblé sur {data?.result.affectedSurface}% vs 100% de la parcelle</p>
            </div>
          </div>
        )}

        {/* Healthy Message */}
        {isHealthy && (
          <div className="lg:col-span-2 bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-xl border border-green-500/20 p-5 transition-all duration-300 hover:border-green-500/40 hover:shadow-xl animate-slide-in-up" style={{ animationDelay: '0.7s', animationFillMode: 'both' }}>
            <h3 className="text-xl font-bold text-green-500 mb-3 flex items-center gap-2">
              <span className="animate-pulse">🌱</span>
              Parcelle en Excellente Santé
            </h3>
            <p className="text-white/70 mb-4">Aucun traitement nécessaire. Continuez vos bonnes pratiques.</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
                <span className="text-2xl">📅</span>
                <p className="text-white text-sm font-bold mt-1">2-3 sem.</p>
                <p className="text-white/40 text-xs">Prochaine analyse</p>
              </div>
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '0.9s', animationFillMode: 'both' }}>
                <span className="text-2xl">💰</span>
                <p className="text-green-500 text-sm font-bold mt-1">0€</p>
                <p className="text-white/40 text-xs">Traitement</p>
              </div>
              <div className="bg-black/20 p-3 rounded-lg transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '1s', animationFillMode: 'both' }}>
                <span className="text-2xl">📈</span>
                <p className="text-white text-sm font-bold mt-1">100%</p>
                <p className="text-white/40 text-xs">Rendement prévu</p>
              </div>
            </div>
          </div>
        )}

        {/* Weather & Conditions */}
        <div className="bg-gray rounded-xl border border-white/5 p-4 transition-all duration-300 hover:border-white/10 hover:shadow-lg animate-scale-in" style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
          <h3 className="text-sm font-bold text-white/70 mb-3 uppercase tracking-wider flex items-center gap-2">
            <span className="animate-pulse-slow">🌤️</span>
            Météo Analyse
          </h3>
          {data?.result.weather ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-black/20 p-2 rounded text-center transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '0.9s', animationFillMode: 'both' }}>
                <span className="text-xl font-bold text-white">{data.result.weather.temperature}°</span>
                <p className="text-white/40 text-[10px]">Temp.</p>
              </div>
              <div className="bg-black/20 p-2 rounded text-center transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '1s', animationFillMode: 'both' }}>
                <span className="text-xl font-bold text-blue-400">{data.result.weather.humidity}%</span>
                <p className="text-white/40 text-[10px]">Humid.</p>
              </div>
              <div className="bg-black/20 p-2 rounded text-center col-span-2 transition-all duration-300 hover:bg-black/30 hover:scale-105 animate-scale-in" style={{ animationDelay: '1.1s', animationFillMode: 'both' }}>
                <span className="text-sm font-bold text-white">{data.result.weather.windSpeed} km/h {data.result.weather.windDirection}</span>
                <p className="text-white/40 text-[10px]">Vent</p>
              </div>
              {data.result.weather.humidity > 70 && !isHealthy && (
                <div className="col-span-2 bg-yellow-500/10 p-2 rounded text-center animate-pulse">
                  <p className="text-yellow-500 text-xs">⚠️ Humidité favorable propagation</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-white/40 text-sm text-center">Non disponible</p>
          )}
        </div>

        {/* Analysis Info - Adapted to source */}
        <div className="bg-gray rounded-xl border border-white/5 p-4 xl:p-5 transition-all duration-300 hover:border-white/10 hover:shadow-lg animate-scale-in" style={{ animationDelay: '0.9s', animationFillMode: 'both' }}>
          <h3 className="text-sm xl:text-base font-bold text-white/70 mb-4 uppercase tracking-wider flex items-center gap-2">
            <span className="animate-pulse-slow">{imageSource === "smartphone" ? "📱" : "📹"}</span>
            Informations d'Analyse
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <span className="text-white/50">Source</span>
              <span className="text-white font-semibold flex items-center gap-1">
                {imageSource === "smartphone" ? (
                  <>📱 Smartphone</>
                ) : (
                  <>📹 Drone</>
                )}
              </span>
            </div>
            
            {imageSource === "smartphone" ? (
              <>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Appareil</span>
                  <span className="text-white">Caméra Smartphone</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Résolution</span>
                  <span className="text-white">HD / 4K</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Qualité</span>
                  <span className="text-[#4CAF50] font-semibold">Optimale</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Modèle IA</span>
                  <span className="text-white">DronIA Mobile v2.1</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/50">Date capture</span>
                  <span className="text-white/60 text-xs">
                    {data?.createdAt && new Date(data.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Capteur</span>
                  <span className="text-white">Multispectral</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Altitude</span>
                  <span className="text-white">45m</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">Résolution</span>
                  <span className="text-white">2.4 cm/px</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <span className="text-white/50">IA</span>
                  <span className="text-white">DronIA v2.1</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/50">ID</span>
                  <span className="text-white/60 text-xs">{data?._id?.slice(-8)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <p className="text-center text-white/30 text-xs mt-6">
        🔬 Analyse IA incluant maladies fongiques, bactériennes et ravageurs microscopiques (acariens, nématodes, pucerons...)
      </p>
    </div>
  );
}

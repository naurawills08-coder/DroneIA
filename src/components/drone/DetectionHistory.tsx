"use client";
import { useState } from "react";
import jsPDF from "jspdf";

interface Detection {
    id: string;
    disease: string;
    confidence: number;
    x: number;
    y: number;
    timestamp: Date;
    zone?: string;
    thumbnail?: string;
    icon?: string;
}

interface DetectionHistoryProps {
    detections: Detection[];
}

// Mapping disease to emoji icons and treatment info
const DISEASE_INFO: Record<string, { icon: string; color: string; treatment: string; prevention: string; severity: string }> = {
    "Mildiou": {
        icon: "🍂",
        color: "#EAB308",
        treatment: "Fongicide à base de cuivre (bouillie bordelaise), retirer les parties infectées",
        prevention: "Éviter l'humidité excessive, espacer les plants, rotation des cultures",
        severity: "Élevée"
    },
    "Oïdium": {
        icon: "⚪",
        color: "#F3F4F6",
        treatment: "Soufre mouillable, bicarbonate de soude, fongicides systémiques",
        prevention: "Bonne aération, éviter les arrosages sur feuillage",
        severity: "Moyenne"
    },
    "Rouille": {
        icon: "🟠",
        color: "#F97316",
        treatment: "Fongicides triazoles, éliminer les résidus de culture",
        prevention: "Variétés résistantes, rotation des cultures",
        severity: "Moyenne"
    },
    "Pucerons": {
        icon: "🐛",
        color: "#22C55E",
        treatment: "Savon noir, pyrèthre naturel, coccinelles (lutte biologique)",
        prevention: "Plantes répulsives (lavande, menthe), eviter excès d'azote",
        severity: "Faible à Moyenne"
    },
    "Acariens": {
        icon: "🔴",
        color: "#EF4444",
        treatment: "Acaricides spécifiques, huile de neem, soufre",
        prevention: "Maintenir humidité, éviter stress hydrique",
        severity: "Moyenne"
    },
    "Thrips": {
        icon: "🪲",
        color: "#A16207",
        treatment: "Spinosad, pyrèthre, pièges chromatiques bleus",
        prevention: "Éliminer mauvaises herbes, filets anti-insectes",
        severity: "Moyenne à Élevée"
    },
};

export default function DetectionHistory({ detections }: DetectionHistoryProps) {
    const [selectedDetection, setSelectedDetection] = useState<Detection | null>(null);
    const [modalType, setModalType] = useState<"map" | "details" | null>(null);
    const [showInterventionModal, setShowInterventionModal] = useState(false);
    const [interventionData, setInterventionData] = useState({
        date: "",
        time: "",
        type: "",
        notes: ""
    });

    const getSeverityColor = (confidence: number) => {
        if (confidence >= 90) return { bg: 'bg-red-500/20', text: 'text-red-500', border: 'border-red-500/30', badge: 'bg-red-500' };
        if (confidence >= 80) return { bg: 'bg-orange-500/20', text: 'text-orange-500', border: 'border-orange-500/30', badge: 'bg-orange-500' };
        return { bg: 'bg-yellow-500/20', text: 'text-yellow-500', border: 'border-yellow-500/30', badge: 'bg-yellow-500' };
    };

    const getDiseaseInfo = (disease: string) => {
        return DISEASE_INFO[disease] || {
            icon: "🦠",
            color: "#EF4444",
            treatment: "Consulter un expert agricole",
            prevention: "Surveillance régulière des cultures",
            severity: "À évaluer"
        };
    };

    const openModal = (detection: Detection, type: "map" | "details") => {
        setSelectedDetection(detection);
        setModalType(type);
    };

    const closeModal = () => {
        setSelectedDetection(null);
        setModalType(null);
    };

    // Export PDF function - Rapport professionnel pour agriculteurs
    const handleExportPDF = async () => {
        if (!selectedDetection) return;

        try {
            const pdf = new jsPDF({
                orientation: "portrait",
                unit: "mm",
                format: "a4"
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 20;
            const contentWidth = pageWidth - 2 * margin;
            let yPos = margin;

            // Couleurs professionnelles
            const primaryGreen = [76, 175, 80]; // #4CAF50
            const darkGreen = [56, 142, 60]; // #388E3C
            const lightGreen = [200, 230, 201]; // #C8E6C9
            const dangerRed = [211, 47, 47]; // #D32F2F
            const warningOrange = [255, 152, 0]; // #FF9800
            const infoBlue = [33, 150, 243]; // #2196F3
            const darkText = [33, 33, 33]; // #212121
            const mediumText = [97, 97, 97]; // #616161
            const lightText = [158, 158, 158]; // #9E9E9E
            const bgLight = [250, 250, 250]; // #FAFAFA

            const diseaseInfo = getDiseaseInfo(selectedDetection.disease);
            const severityColor = selectedDetection.confidence >= 90 ? dangerRed : 
                                 selectedDetection.confidence >= 80 ? warningOrange : 
                                 primaryGreen;

            // Fonction pour dessiner une carte avec ombre
            const drawCard = (x: number, y: number, w: number, h: number, bgColor: number[], title?: string, titleColor?: number[]) => {
                // Ombre
                pdf.setFillColor(0, 0, 0, 0.1);
                pdf.roundedRect(x + 1, y + 1, w, h, 2, 2, "F");
                
                // Carte principale
                pdf.setFillColor(bgColor[0], bgColor[1], bgColor[2]);
                pdf.roundedRect(x, y, w, h, 2, 2, "F");
                
                // Bordure subtile
                pdf.setDrawColor(200, 200, 200);
                pdf.setLineWidth(0.2);
                pdf.roundedRect(x, y, w, h, 2, 2, "D");
                
                if (title && titleColor) {
                    pdf.setFontSize(11);
                    pdf.setFont("helvetica", "bold");
                    pdf.setTextColor(titleColor[0], titleColor[1], titleColor[2]);
                    pdf.text(title, x + 8, y + 8);
                }
            };

            // Fonction pour dessiner une barre de progression
            const drawProgressBar = (x: number, y: number, width: number, height: number, value: number, color: number[]) => {
                // Fond
                pdf.setFillColor(230, 230, 230);
                pdf.roundedRect(x, y, width, height, 1, 1, "F");
                
                // Barre
                const barWidth = (width * value) / 100;
                pdf.setFillColor(color[0], color[1], color[2]);
                pdf.roundedRect(x, y, barWidth, height, 1, 1, "F");
            };

            // ========== PAGE 1 ==========
            
            // En-tête avec gradient
            pdf.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
            pdf.rect(0, 0, pageWidth, 40, "F");
            
            // Logo/Titre
            pdf.setFontSize(28);
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(255, 255, 255);
            pdf.text("DronIA", margin, 25);
            
            pdf.setFontSize(12);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(255, 255, 255, 0.9);
            pdf.text("Rapport d'Analyse Agricole", margin, 33);
            
            // Date du rapport
            pdf.setFontSize(10);
            pdf.text(`Généré le ${new Date().toLocaleDateString('fr-FR', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}`, pageWidth - margin, 33, { align: "right" });

            yPos = 50;

            // Carte principale - Résumé de la détection
            drawCard(margin, yPos, contentWidth, 35, [255, 255, 255], "RÉSUMÉ DE LA DÉTECTION", darkText);
            
            pdf.setFontSize(20);
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(darkText[0], darkText[1], darkText[2]);
            pdf.text(`${selectedDetection.disease}`, margin + 8, yPos + 18);
            
            // Badge de confiance
            const badgeX = pageWidth - margin - 50;
            pdf.setFillColor(severityColor[0], severityColor[1], severityColor[2]);
            pdf.roundedRect(badgeX, yPos + 8, 45, 12, 2, 2, "F");
            pdf.setFontSize(14);
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(255, 255, 255);
            pdf.text(`${selectedDetection.confidence}%`, badgeX + 22.5, yPos + 16, { align: "center" });
            
            // Barre de progression de confiance
            yPos += 25;
            pdf.setFontSize(9);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            pdf.text("Niveau de confiance", margin + 8, yPos + 5);
            drawProgressBar(margin + 8, yPos + 7, contentWidth - 16, 4, selectedDetection.confidence, severityColor);
            
            yPos += 50;

            // Grille d'informations
            const infoBoxWidth = (contentWidth - 8) / 2;
            const infoBoxHeight = 25;

            // Zone
            drawCard(margin, yPos, infoBoxWidth, infoBoxHeight, bgLight, "📍 ZONE DÉTECTÉE", darkText);
            pdf.setFontSize(14);
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(darkText[0], darkText[1], darkText[2]);
            pdf.text(selectedDetection.zone || "Zone non spécifiée", margin + 8, yPos + 18, { maxWidth: infoBoxWidth - 16 });

            // Sévérité
            drawCard(margin + infoBoxWidth + 8, yPos, infoBoxWidth, infoBoxHeight, bgLight, "⚠️ SÉVÉRITÉ", darkText);
            pdf.setFontSize(14);
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(severityColor[0], severityColor[1], severityColor[2]);
            pdf.text(diseaseInfo.severity, margin + infoBoxWidth + 16, yPos + 18);

            yPos += infoBoxHeight + 12;

            // Date et Heure
            drawCard(margin, yPos, infoBoxWidth, infoBoxHeight, bgLight, "📅 DATE DE DÉTECTION", darkText);
            pdf.setFontSize(11);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            pdf.text(selectedDetection.timestamp.toLocaleDateString('fr-FR', { 
                weekday: 'long',
                day: 'numeric', 
                month: 'long', 
                year: 'numeric'
            }), margin + 8, yPos + 18, { maxWidth: infoBoxWidth - 16 });

            // Coordonnées
            drawCard(margin + infoBoxWidth + 8, yPos, infoBoxWidth, infoBoxHeight, bgLight, "📍 COORDONNÉES", darkText);
            pdf.setFontSize(11);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            pdf.text(`X: ${selectedDetection.x}% | Y: ${selectedDetection.y}%`, margin + infoBoxWidth + 16, yPos + 18);

            yPos += infoBoxHeight + 20;

            // Section Traitement Recommandé
            drawCard(margin, yPos, contentWidth, 50, [232, 245, 233], "💊 TRAITEMENT RECOMMANDÉ", darkGreen);
            yPos += 15;
            
            pdf.setFontSize(10);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            const treatmentLines = pdf.splitTextToSize(diseaseInfo.treatment, contentWidth - 16);
            pdf.text(treatmentLines, margin + 8, yPos);
            yPos += treatmentLines.length * 5 + 10;

            // Section Prévention
            if (yPos > pageHeight - 50) {
                pdf.addPage();
                yPos = margin;
            }

            drawCard(margin, yPos, contentWidth, 50, [227, 242, 253], "🛡️ MESURES DE PRÉVENTION", infoBlue);
            yPos += 15;
            
            pdf.setFontSize(10);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            const preventionLines = pdf.splitTextToSize(diseaseInfo.prevention, contentWidth - 16);
            pdf.text(preventionLines, margin + 8, yPos);
            yPos += preventionLines.length * 5 + 15;

            // ========== PAGE 2 - Actions Recommandées ==========
            pdf.addPage();
            yPos = margin;

            // Titre de section
            pdf.setFontSize(18);
            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(darkText[0], darkText[1], darkText[2]);
            pdf.text("PLAN D'ACTION RECOMMANDÉ", margin, yPos);
            
            // Ligne de séparation
            pdf.setDrawColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
            pdf.setLineWidth(1);
            pdf.line(margin, yPos + 5, margin + 80, yPos + 5);

            yPos += 20;

            // Actions immédiates
            drawCard(margin, yPos, contentWidth, 40, [255, 243, 224], "⚡ ACTIONS IMMÉDIATES", warningOrange);
            yPos += 15;
            
            pdf.setFontSize(10);
            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            
            const immediateActions = [
                `1. Inspecter manuellement la zone détectée (${selectedDetection.zone || "zone concernée"})`,
                `2. Isoler les plantes affectées si possible`,
                `3. Documenter l'étendue de la maladie avec photos`,
                `4. Préparer les produits de traitement recommandés`
            ];
            
            immediateActions.forEach((action, idx) => {
                pdf.text(action, margin + 8, yPos + (idx * 5));
            });

            yPos += 50;

            // Actions à court terme
            drawCard(margin, yPos, contentWidth, 40, [232, 245, 233], "📅 ACTIONS À COURT TERME (1-7 jours)", darkGreen);
            yPos += 15;
            
            const shortTermActions = [
                `1. Appliquer le traitement recommandé selon les instructions`,
                `2. Surveiller l'évolution de la maladie quotidiennement`,
                `3. Adapter les conditions environnementales (arrosage, aération)`,
                `4. Noter les réactions des plantes au traitement`
            ];
            
            shortTermActions.forEach((action, idx) => {
                pdf.text(action, margin + 8, yPos + (idx * 5));
            });

            yPos += 50;

            // Actions à long terme
            if (yPos > pageHeight - 50) {
                pdf.addPage();
                yPos = margin;
            }

            drawCard(margin, yPos, contentWidth, 40, [227, 242, 253], "🔮 ACTIONS À LONG TERME (1-3 mois)", infoBlue);
            yPos += 15;
            
            const longTermActions = [
                `1. Mettre en place les mesures de prévention recommandées`,
                `2. Planifier une rotation des cultures si applicable`,
                `3. Améliorer les pratiques culturales générales`,
                `4. Programmer des inspections régulières avec DronIA`
            ];
            
            longTermActions.forEach((action, idx) => {
                pdf.text(action, margin + 8, yPos + (idx * 5));
            });

            yPos += 50;

            // Notes importantes
            if (yPos > pageHeight - 60) {
                pdf.addPage();
                yPos = margin;
            }

            drawCard(margin, yPos, contentWidth, 30, [255, 235, 238], "⚠️ NOTES IMPORTANTES", dangerRed);
            yPos += 12;
            
            pdf.setFontSize(9);
            pdf.setFont("helvetica", "italic");
            pdf.setTextColor(mediumText[0], mediumText[1], mediumText[2]);
            pdf.text("• Respectez les délais d'attente avant récolte après traitement", margin + 8, yPos);
            pdf.text("• Portez un équipement de protection lors de l'application", margin + 8, yPos + 5);
            pdf.text("• Consultez un expert agronome en cas de doute", margin + 8, yPos + 10);

            // Pied de page sur toutes les pages
            const totalPages = pdf.getNumberOfPages();
            for (let i = 1; i <= totalPages; i++) {
                pdf.setPage(i);
                
                // Ligne de séparation
                pdf.setDrawColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
                pdf.setLineWidth(0.5);
                pdf.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);
                
                // Informations du pied de page
                pdf.setFontSize(8);
                pdf.setTextColor(lightText[0], lightText[1], lightText[2]);
                pdf.text(
                    `Page ${i} sur ${totalPages}`,
                    margin,
                    pageHeight - 12
                );
                pdf.text(
                    "DronIA - Intelligence Artificielle pour l'Agriculture",
                    pageWidth - margin,
                    pageHeight - 12,
                    { align: "right" }
                );
            }

            // Sauvegarder
            const fileName = `DronIA_Rapport_${selectedDetection.disease.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
            pdf.save(fileName);
        } catch (error) {
            console.error("Erreur export PDF:", error);
            alert("Erreur lors de l'export PDF: " + (error as Error).message);
        }
    };

    // Handle intervention planning
    const handlePlanIntervention = () => {
        setShowInterventionModal(true);
    };

    const handleInterventionSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would normally send the data to your backend
        alert(`Intervention planifiée pour le ${interventionData.date} à ${interventionData.time}\nType: ${interventionData.type}\nNotes: ${interventionData.notes}`);
        setShowInterventionModal(false);
        setInterventionData({ date: "", time: "", type: "", notes: "" });
    };

    return (
        <>
            <div className="bg-gray rounded-xl border border-white/5 p-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        📋 Historique Détections
                        {detections.length > 0 && (
                            <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full animate-pulse">
                                {detections.length} nouvelle{detections.length > 1 ? 's' : ''}
                            </span>
                        )}
                    </h3>
                </div>

                {detections.length === 0 ? (
                    <div className="text-center py-12 bg-black/20 rounded-xl">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="text-white/70 font-bold">Aucune détection</p>
                        <p className="text-white/40 text-sm mt-1">Surveillance active, aucune anomalie détectée.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto">
                        {detections.slice().reverse().map((det, idx) => {
                            const colors = getSeverityColor(det.confidence);
                            const diseaseInfo = getDiseaseInfo(det.disease);
                            return (
                                <div
                                    key={det.id}
                                    className={`${colors.bg} border ${colors.border} rounded-xl p-4 transition-all duration-300 hover:scale-[1.02] group`}
                                >
                                    <div className="flex gap-3">
                                        <div
                                            className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
                                            style={{ backgroundColor: `${diseaseInfo.color}20` }}
                                        >
                                            {diseaseInfo.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <h4 className={`font-bold ${colors.text} truncate`}>{det.disease}</h4>
                                                <span className={`flex-shrink-0 text-xs px-2 py-0.5 rounded ${colors.badge} text-white font-bold`}>
                                                    {det.confidence}%
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1 mt-1 text-white/50 text-xs">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                </svg>
                                                <span className="truncate">{det.zone || `Zone ${det.x}%`}</span>
                                            </div>
                                            <div className="flex items-center gap-1 mt-1 text-white/40 text-xs">
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                <span>{det.timestamp.toLocaleTimeString('fr-FR')}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-3 pt-3 border-t border-white/5">
                                        <button
                                            onClick={() => openModal(det, "map")}
                                            className="flex-1 bg-main/20 hover:bg-main/30 text-main hover:text-white text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-1 font-bold"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                                            </svg>
                                            Localiser
                                        </button>
                                        <button
                                            onClick={() => openModal(det, "details")}
                                            className="flex-1 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-1 font-bold"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Détails
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Modal Overlay */}
            {selectedDetection && modalType && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
                    onClick={closeModal}
                >
                    <div
                        className="bg-gray rounded-2xl border border-white/10 max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-4 border-b border-white/10 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                {modalType === "map" ? "📍 Localisation" : "📋 Détails"} - {selectedDetection.disease}
                            </h3>
                            <button
                                onClick={closeModal}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                            >
                                <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="p-6 overflow-y-auto max-h-[70vh]">
                            {modalType === "map" ? (
                                // Map View
                                <div className="space-y-4">
                                    {/* Field Map with Detection Marker */}
                                    <div className="relative bg-black/30 rounded-xl overflow-hidden aspect-video border border-white/10">
                                        {/* Simulated field grid */}
                                        <div className="absolute inset-0" style={{
                                            backgroundImage: `
                        linear-gradient(rgba(34,197,94,0.1) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(34,197,94,0.1) 1px, transparent 1px)
                      `,
                                            backgroundSize: '40px 40px'
                                        }} />

                                        {/* Field sections */}
                                        <div className="absolute inset-4 grid grid-cols-4 grid-rows-3 gap-2">
                                            {Array.from({ length: 12 }).map((_, i) => (
                                                <div
                                                    key={i}
                                                    className={`rounded-lg border transition-all ${i === Math.floor(selectedDetection.x / 25) + Math.floor(selectedDetection.y / 33) * 4
                                                            ? 'bg-red-500/30 border-red-500 animate-pulse'
                                                            : 'bg-green-500/10 border-green-500/20'
                                                        }`}
                                                />
                                            ))}
                                        </div>

                                        {/* Detection marker */}
                                        <div
                                            className="absolute w-8 h-8 -ml-4 -mt-4 flex items-center justify-center"
                                            style={{ left: `${selectedDetection.x}%`, top: `${selectedDetection.y}%` }}
                                        >
                                            <div className="absolute w-8 h-8 bg-red-500/50 rounded-full animate-ping" />
                                            <div className="relative w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white">
                                                !
                                            </div>
                                        </div>

                                        {/* Compass */}
                                        <div className="absolute top-3 right-3 w-10 h-10 bg-black/60 rounded-full flex items-center justify-center text-white/70 text-xs font-bold">
                                            N
                                        </div>

                                        {/* Scale */}
                                        <div className="absolute bottom-3 left-3 flex items-center gap-2 text-white/50 text-xs">
                                            <div className="w-16 h-1 bg-white/30" />
                                            <span>50m</span>
                                        </div>
                                    </div>

                                    {/* Location Info */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-black/20 rounded-xl p-4">
                                            <span className="text-white/50 text-xs uppercase tracking-wider">Zone</span>
                                            <p className="text-white font-bold mt-1">{selectedDetection.zone}</p>
                                        </div>
                                        <div className="bg-black/20 rounded-xl p-4">
                                            <span className="text-white/50 text-xs uppercase tracking-wider">Coordonnées</span>
                                            <p className="text-white font-bold mt-1">X: {selectedDetection.x}% | Y: {selectedDetection.y}%</p>
                                        </div>
                                    </div>

                                    <button 
                                        onClick={handlePlanIntervention}
                                        className="w-full bg-main hover:bg-second text-white py-3 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        </svg>
                                        Planifier une intervention
                                    </button>
                                </div>
                            ) : (
                                // Details View
                                <div className="space-y-4">
                                    {/* Disease Header */}
                                    <div className="flex items-center gap-4 p-4 bg-black/20 rounded-xl">
                                        <div
                                            className="w-16 h-16 rounded-xl flex items-center justify-center text-4xl"
                                            style={{ backgroundColor: `${getDiseaseInfo(selectedDetection.disease).color}20` }}
                                        >
                                            {getDiseaseInfo(selectedDetection.disease).icon}
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-bold text-white">{selectedDetection.disease}</h4>
                                            <p className="text-white/50 text-sm">Détecté le {selectedDetection.timestamp.toLocaleDateString('fr-FR')} à {selectedDetection.timestamp.toLocaleTimeString('fr-FR')}</p>
                                        </div>
                                        <div className="ml-auto">
                                            <div className={`px-4 py-2 rounded-xl font-bold text-lg ${selectedDetection.confidence >= 90 ? 'bg-red-500 text-white' :
                                                    selectedDetection.confidence >= 80 ? 'bg-orange-500 text-white' :
                                                        'bg-yellow-500 text-black'
                                                }`}>
                                                {selectedDetection.confidence}%
                                            </div>
                                        </div>
                                    </div>

                                    {/* Info Grid */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-black/20 rounded-xl p-4">
                                            <div className="flex items-center gap-2 text-white/50 text-xs uppercase tracking-wider mb-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                </svg>
                                                Sévérité
                                            </div>
                                            <p className="text-white font-bold">{getDiseaseInfo(selectedDetection.disease).severity}</p>
                                        </div>
                                        <div className="bg-black/20 rounded-xl p-4">
                                            <div className="flex items-center gap-2 text-white/50 text-xs uppercase tracking-wider mb-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                </svg>
                                                Zone
                                            </div>
                                            <p className="text-white font-bold">{selectedDetection.zone}</p>
                                        </div>
                                    </div>

                                    {/* Treatment */}
                                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                                        <div className="flex items-center gap-2 text-green-500 text-sm font-bold mb-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Traitement recommandé
                                        </div>
                                        <p className="text-white/80 text-sm">{getDiseaseInfo(selectedDetection.disease).treatment}</p>
                                    </div>

                                    {/* Prevention */}
                                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                                        <div className="flex items-center gap-2 text-blue-500 text-sm font-bold mb-2">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                            </svg>
                                            Prévention
                                        </div>
                                        <p className="text-white/80 text-sm">{getDiseaseInfo(selectedDetection.disease).prevention}</p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={handleExportPDF}
                                            className="flex-1 bg-main hover:bg-second text-white py-3 rounded-xl font-bold transition-colors"
                                        >
                                            Générer un rapport
                                        </button>
                                        <button
                                            onClick={() => setModalType("map")}
                                            className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-bold transition-colors"
                                        >
                                            Voir sur la carte
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Intervention Planning Modal */}
            {showInterventionModal && selectedDetection && (
                <div
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
                    onClick={() => setShowInterventionModal(false)}
                >
                    <div
                        className="bg-gray rounded-2xl border border-white/10 max-w-md w-full shadow-2xl animate-scale-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                </svg>
                                Planifier une intervention
                            </h3>
                            <p className="text-white/60 text-sm mb-4">
                                Détection: <span className="text-main font-bold">{selectedDetection.disease}</span> ({selectedDetection.confidence}%)
                            </p>
                            
                            <form onSubmit={handleInterventionSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-white/70 text-sm mb-2">Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={interventionData.date}
                                        onChange={(e) => setInterventionData({...interventionData, date: e.target.value})}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-main"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-white/70 text-sm mb-2">Heure</label>
                                    <input
                                        type="time"
                                        required
                                        value={interventionData.time}
                                        onChange={(e) => setInterventionData({...interventionData, time: e.target.value})}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-main"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-white/70 text-sm mb-2">Type d'intervention</label>
                                    <select
                                        required
                                        value={interventionData.type}
                                        onChange={(e) => setInterventionData({...interventionData, type: e.target.value})}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-main"
                                    >
                                        <option value="">Sélectionner...</option>
                                        <option value="Traitement chimique">Traitement chimique</option>
                                        <option value="Traitement biologique">Traitement biologique</option>
                                        <option value="Inspection manuelle">Inspection manuelle</option>
                                        <option value="Prélèvement échantillon">Prélèvement échantillon</option>
                                        <option value="Autre">Autre</option>
                                    </select>
                                </div>
                                
                                <div>
                                    <label className="block text-white/70 text-sm mb-2">Notes</label>
                                    <textarea
                                        value={interventionData.notes}
                                        onChange={(e) => setInterventionData({...interventionData, notes: e.target.value})}
                                        rows={3}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-main resize-none"
                                        placeholder="Ajoutez des notes ou instructions..."
                                    />
                                </div>
                                
                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowInterventionModal(false)}
                                        className="flex-1 bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-bold transition-colors"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-main hover:bg-second text-white py-3 rounded-xl font-bold transition-colors"
                                    >
                                        Planifier
                                    </button>
                                </div>
                            </form>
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
        </>
    );
}

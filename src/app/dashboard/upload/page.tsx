"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import { Upload as UploadIcon, X, Camera, CheckCircle2, Loader2, Image as ImageIcon, FileImage, Sparkles, AlertCircle, BookOpen } from "lucide-react";

// Crop types with icons
const CROP_TYPES = [
  { value: "tomate", label: "Tomate", icon: "🍅" },
  { value: "vigne", label: "Vigne", icon: "🍇" },
  { value: "ble", label: "Blé", icon: "🌾" },
  { value: "mais", label: "Maïs", icon: "🌽" },
  { value: "pomme_terre", label: "Pomme de terre", icon: "🥔" },
  { value: "carotte", label: "Carotte", icon: "🥕" },
  { value: "salade", label: "Salade", icon: "🥬" },
  { value: "autre", label: "Autre", icon: "🌱" },
];

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Form fields (only optional info not repeated in form page)
  const [cropType, setCropType] = useState("");
  const [notes, setNotes] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile: File) => {
    setFile(selectedFile);
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    // Convert to Base64 and save
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      localStorage.setItem("uploadedImage", base64String);
      localStorage.setItem("imageSource", "smartphone");
      // Save optional info (region and parcel will be asked in form page)
      localStorage.setItem("uploadData", JSON.stringify({
        cropType,
        notes,
        timestamp: new Date().toISOString()
      }));

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Navigate after short delay to show completion
      setTimeout(() => {
        setIsUploading(false);
        window.location.href = "/dashboard/form";
      }, 500);
    };
    reader.readAsDataURL(file);
  };

  const isFormValid = file !== null;

  return (
    <div className="max-w-7xl mx-auto animate-fade-in p-4 lg:p-6 xl:p-8">
      {/* Header */}
      <div className="mb-8 xl:mb-12">
        <div className="flex items-center gap-4 xl:gap-6 mb-4 xl:mb-6">
          <div className="p-3 xl:p-4 bg-gradient-to-br from-[#4CAF50]/20 to-[#51b054]/20 rounded-2xl border border-[#4CAF50]/30">
            <Camera className="w-8 h-8 xl:w-10 xl:h-10 text-[#4CAF50]" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-nunito font-black text-white flex items-center gap-3">
              Analyse <span className="text-[#4CAF50]">Smartphone</span>
              <span className="text-xs xl:text-sm bg-[#4CAF50]/20 text-[#4CAF50] px-3 py-1 xl:px-4 xl:py-1.5 rounded-full font-normal border border-[#4CAF50]/30">
                IA
              </span>
            </h1>
            <p className="text-white/60 text-sm xl:text-base mt-1">Diagnostic instantané de vos cultures par intelligence artificielle</p>
          </div>
        </div>

        {/* Quick link to drone mode */}
        <div className="p-4 xl:p-5 bg-gradient-to-r from-[#4CAF50]/10 via-[#51b054]/5 to-transparent border border-[#4CAF50]/20 rounded-xl flex items-center justify-between backdrop-blur-sm">
          <div className="flex items-center gap-3 text-sm xl:text-base">
            <Sparkles className="w-5 h-5 xl:w-6 xl:h-6 text-[#4CAF50]" />
            <span className="text-white/70">Pour la surveillance temps réel, utilisez le</span>
          </div>
          <Link 
            href="/dashboard/drone" 
            className="text-[#4CAF50] hover:text-[#51b054] font-bold text-sm flex items-center gap-2 transition-colors group"
          >
            Mode Drone
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-gray rounded-2xl border border-white/5 shadow-2xl overflow-hidden">
        <div className="p-6 lg:p-10 xl:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">

            {/* Left: Upload Zone & Preview */}
            <div className="space-y-6 xl:space-y-8">
              <h2 className="text-lg xl:text-xl font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5 xl:w-6 xl:h-6 text-[#4CAF50]" />
                Image de la Culture
                <span className="text-xs text-red-500">*</span>
              </h2>

              {/* Upload Zone */}
              <div
                className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden
                  ${isDragging ? 'border-blue-500 bg-blue-500/10 scale-[1.02]' : 'border-white/20 hover:border-blue-500/50 hover:bg-white/5'}
                  ${file ? 'border-blue-500 bg-blue-500/5' : ''}
                `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !file && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                />

                {file && preview ? (
                  <div className="relative group">
                    {/* Preview Image */}
                    <div className="aspect-[4/3] relative rounded-xl overflow-hidden">
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {/* Overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                      
                      {/* Success indicator */}
                      <div className="absolute top-3 right-3 bg-[#4CAF50] rounded-full p-2 shadow-lg">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                    </div>

                    {/* File Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <div className="flex items-center justify-between bg-black/60 backdrop-blur-sm rounded-lg p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#4CAF50]/20 rounded-lg flex items-center justify-center border border-[#4CAF50]/30">
                            <FileImage className="w-5 h-5 text-[#4CAF50]" />
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm truncate max-w-[200px]">{file.name}</p>
                            <p className="text-white/60 text-xs">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFile();
                          }}
                          className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 transition-colors border border-red-500/30"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[4/3] flex flex-col items-center justify-center p-8 text-center">
                    <div className={`p-6 rounded-2xl mb-4 transition-all duration-300 ${
                      isDragging 
                        ? 'bg-[#4CAF50]/20 scale-110 border-2 border-[#4CAF50]/50' 
                        : 'bg-white/5 border-2 border-dashed border-white/10'
                    }`}>
                      <UploadIcon className={`w-12 h-12 transition-all ${isDragging ? 'text-[#4CAF50]' : 'text-white/40'}`} />
                    </div>
                    <p className="text-white font-bold text-lg mb-1">
                      {isDragging ? 'Déposez votre image ici' : 'Glissez-déposez votre image'}
                    </p>
                    <p className="text-white/50 text-sm mb-4">
                      ou <span className="text-[#4CAF50] font-bold">cliquez pour parcourir</span>
                    </p>
                    <div className="flex items-center gap-2 text-white/30 text-xs">
                      <span className="px-2 py-1 bg-white/5 rounded border border-white/10">PNG</span>
                      <span className="px-2 py-1 bg-white/5 rounded border border-white/10">JPG</span>
                      <span className="px-2 py-1 bg-white/5 rounded border border-white/10">WEBP</span>
                      <span className="text-white/20">Max 10MB</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Tips */}
              <div className="bg-gradient-to-br from-[#4CAF50]/10 to-[#51b054]/5 rounded-xl p-4 border border-[#4CAF50]/20">
                <h4 className="text-white/90 text-sm font-bold mb-3 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#4CAF50]" />
                  Conseils pour une bonne photo
                </h4>
                <ul className="space-y-2 text-white/70 text-xs">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF50] flex-shrink-0" />
                    <span>Photo nette et bien éclairée</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF50] flex-shrink-0" />
                    <span>Feuilles visibles en gros plan</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#4CAF50] flex-shrink-0" />
                    <span>Inclure les zones suspectes</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right: Optional Information */}
            <div className="space-y-6 xl:space-y-8">
              <h2 className="text-lg xl:text-xl font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 xl:w-6 xl:h-6 text-[#4CAF50]" />
                Informations complémentaires (optionnel)
              </h2>

              <p className="text-white/50 text-xs xl:text-sm mb-4">
                La région et la parcelle seront demandées à l'étape suivante. Vous pouvez renseigner ces informations maintenant si vous le souhaitez.
              </p>

              {/* Crop Type */}
              <div>
                <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 xl:w-5 xl:h-5 text-[#4CAF50]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Type de Culture
                </label>
                <div className="grid grid-cols-4 gap-2 xl:gap-3">
                  {CROP_TYPES.map(crop => (
                    <button
                      key={crop.value}
                      type="button"
                      onClick={() => setCropType(crop.value)}
                      className={`p-3 xl:p-4 rounded-xl border text-center transition-all ${
                        cropType === crop.value
                          ? 'bg-[#4CAF50]/20 border-[#4CAF50] text-white shadow-lg shadow-[#4CAF50]/20'
                          : 'bg-black/20 border-white/10 text-white/60 hover:border-[#4CAF50]/50 hover:text-white hover:bg-[#4CAF50]/5'
                        }`}
                    >
                      <span className="text-xl xl:text-2xl block mb-1">{crop.icon}</span>
                      <span className="text-[10px] xl:text-xs font-bold">{crop.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs xl:text-sm font-bold text-white/70 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 xl:w-5 xl:h-5 text-[#4CAF50]" />
                  Notes (optionnel)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Décrivez les symptômes observés, date d'apparition..."
                  rows={3}
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 xl:px-5 xl:py-4 text-white text-sm xl:text-base placeholder-white/30 focus:outline-none focus:border-[#4CAF50] transition-colors resize-none hover:border-white/20"
                />
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {isUploading && (
            <div className="mt-8 xl:mt-10 p-6 xl:p-8 bg-gradient-to-r from-[#4CAF50]/10 to-[#51b054]/5 rounded-xl border border-[#4CAF50]/20">
              <div className="flex justify-between items-center text-sm mb-3">
                <div className="flex items-center gap-2 text-white/90">
                  <Loader2 className="w-4 h-4 text-[#4CAF50] animate-spin" />
                  <span>Analyse IA en cours...</span>
                </div>
                <span className="text-[#4CAF50] font-bold">{Math.round(uploadProgress)}%</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#4CAF50] to-[#51b054] h-full rounded-full transition-all duration-300 shadow-lg shadow-[#4CAF50]/30"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-white/50 text-xs mt-2">Traitement de l'image par l'IA...</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8 xl:mt-10 flex items-center justify-between">
            <p className="text-white/40 text-xs xl:text-sm">
              <span className="text-red-500">*</span> Image requise pour l'analyse
            </p>
            <button
              disabled={!isFormValid || isUploading}
              onClick={handleUpload}
              className={`px-8 xl:px-10 py-4 xl:py-5 rounded-xl font-bold text-white text-base xl:text-lg transition-all duration-300 flex items-center gap-3
                ${!isFormValid || isUploading
                  ? 'bg-white/10 cursor-not-allowed opacity-50'
                  : 'bg-gradient-to-r from-[#4CAF50] to-[#51b054] hover:from-[#45a049] hover:to-[#4CAF50] shadow-lg shadow-[#4CAF50]/30 transform hover:-translate-y-1 hover:shadow-xl hover:shadow-[#4CAF50]/40'
                }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analyse IA en cours...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Lancer l'Analyse IA</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

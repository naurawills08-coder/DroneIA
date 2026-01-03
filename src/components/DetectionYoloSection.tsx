// components/DetectionYoloSection.tsx
export default function DetectionYoloSection({ prediction }) {
  if (!prediction?.result?.detectedObjects?.length) return null;

  const analysisType = prediction?.analysisType || "plantes";

  return (
    <section className="card">
      <h2>Détection YOLO {analysisType === "insectes" ? "- Insectes" : "- Plantes"}</h2>

      {/* Image annotée */}
      {prediction.yoloImage && (
        <img
          src={prediction.yoloImage}
          alt="YOLO detection"
          className="rounded"
        />
      )}

      {/* Liste des objets */}
      <ul>
        {prediction.result.detectedObjects.map((obj, i) => (
          <li key={i}>
            <strong>{obj.label}</strong> — {obj.confidence?.toFixed(1) || obj.confidence} • {obj.class || 'Classe inconnue'}
          </li>
        ))}
      </ul>
    </section>
  );
}

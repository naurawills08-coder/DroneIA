// components/DetectionYoloSection.tsx
export default function DetectionYoloSection({ prediction }) {
  if (!prediction?.result?.detectedObjects?.length) return null;

  return (
    <section className="card">
      <h2>Détection YOLO</h2>

      {/* Image annotée */}
      {prediction.result.annotatedImage && (
        <img
          src={prediction.result.annotatedImage}
          alt="YOLO detection"
          className="rounded"
        />
      )}

      {/* Liste des objets */}
      <ul>
        {prediction.result.detectedObjects.map((obj, i) => (
          <li key={i}>
            <strong>{obj.label}</strong> — {obj.confidence.toFixed(1)}%
          </li>
        ))}
      </ul>
    </section>
  );
}

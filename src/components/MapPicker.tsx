"use client";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { useEffect, useState, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet's default icon issue in Next.js
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

function LocationMarker({
    onLocationSelect,
    position,
    setPosition
}: {
    onLocationSelect: (lat: number, lng: number) => void;
    position: L.LatLng | null;
    setPosition: (pos: L.LatLng) => void;
}) {
    useMapEvents({
        click(e) {
            setPosition(e.latlng);
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return position === null ? null : <Marker position={position} />;
}

function MapController({
    center,
    shouldFly
}: {
    center: L.LatLngExpression;
    shouldFly: boolean;
}) {
    const map = useMap();
    const hasFlewRef = useRef(false);

    useEffect(() => {
        if (shouldFly && !hasFlewRef.current) {
            map.flyTo(center, 18);
            hasFlewRef.current = true;
        } else if (shouldFly) {
            // Subsequent updates - fly to new position
            map.flyTo(center, 18);
        }
    }, [center, shouldFly, map]);

    return null;
}

export default function MapPicker({
    onSelect,
    initialPosition
}: {
    onSelect: (lat: number, lng: number) => void;
    initialPosition?: { lat: number; lng: number } | null;
}) {
    const [isMounted, setIsMounted] = useState(false);
    const [markerPosition, setMarkerPosition] = useState<L.LatLng | null>(null);
    const prevPositionRef = useRef<{ lat: number; lng: number } | null>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Update marker when initialPosition changes from parent (e.g., geolocation)
    useEffect(() => {
        if (initialPosition &&
            (prevPositionRef.current?.lat !== initialPosition.lat ||
                prevPositionRef.current?.lng !== initialPosition.lng)) {
            setMarkerPosition(new L.LatLng(initialPosition.lat, initialPosition.lng));
            prevPositionRef.current = initialPosition;
        }
    }, [initialPosition]);

    if (!isMounted)
        return (
            <div className="h-full w-full bg-[#1a1a1a] flex items-center justify-center text-white/30 animate-pulse">
                Chargement de la carte...
            </div>
        );

    const defaultCenter = { lat: 46.603354, lng: 1.888334 };
    const center = markerPosition
        ? { lat: markerPosition.lat, lng: markerPosition.lng }
        : (initialPosition || defaultCenter);
    const zoom = initialPosition ? 18 : 6;

    return (
        <MapContainer
            center={defaultCenter}
            zoom={6}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
        >
            {/* Google Hybrid - Satellite with Labels built-in */}
            <TileLayer
                url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                attribution='&copy; Google Maps'
            />
            <MapController center={center} shouldFly={!!initialPosition || !!markerPosition} />
            <LocationMarker
                onLocationSelect={onSelect}
                position={markerPosition}
                setPosition={setMarkerPosition}
            />
        </MapContainer>
    );
}

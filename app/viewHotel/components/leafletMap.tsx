"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(L.Icon.Default as any).mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
})

interface LeafletMapProps {
  lat: number;
  lng: number;
  name?: string;
}

export default function LeafletMap({ lat, lng, name }: LeafletMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return; // tránh initialize nhiều lần

    mapRef.current = L.map(containerRef.current).setView([lat, lng], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapRef.current);

    if (name) {
      L.marker([lat, lng]).addTo(mapRef.current).bindPopup(name);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove(); // cleanup
        mapRef.current = null;   // reset ref
      }
    };
  }, [lat, lng, name]);

  return <div ref={containerRef} className="w-full h-full rounded-lg" />;
}

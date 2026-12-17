"use client";
// Loaded only in the browser via ./Map (Leaflet touches window on import).
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";

export interface Pin {
  id: string;
  lat: number;
  lng: number;
  label: string;
  glyph: string;
  kind: "restaurant" | "spot";
  dim?: boolean;
}

export interface MapViewProps {
  pins: Pin[];
  lines?: [number, number][][];
  onPinClick?: (id: string) => void;
  className?: string;
}

const icon = (p: Pin) =>
  L.divIcon({
    html: `<div class="pin ${p.kind === "spot" ? "pin-spot" : ""} ${p.dim ? "pin-dim" : ""}">${p.glyph}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    className: "",
  });

function FitBounds({ pins }: { pins: Pin[] }) {
  const map = useMap();
  const key = pins.map((p) => p.id).join();
  useEffect(() => {
    map.invalidateSize();
    if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], 16);
    else if (pins.length) map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), { padding: [32, 32], maxZoom: 16 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

export default function MapView({ pins, lines = [], onPinClick, className = "h-72" }: MapViewProps) {
  return (
    <MapContainer center={[47.659, -122.311]} zoom={15} scrollWheelZoom={false} className={`z-0 w-full rounded-2xl ${className}`}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {lines.map((l, i) => (
        <Polyline key={i} positions={l} pathOptions={{ color: "#342D47", weight: 4, dashArray: "6 8" }} />
      ))}
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={icon(p)} eventHandlers={{ click: () => onPinClick?.(p.id) }} keyboard>
          <Tooltip direction="top" offset={[0, -18]}>{p.label}</Tooltip>
        </Marker>
      ))}
      <FitBounds pins={pins} />
    </MapContainer>
  );
}

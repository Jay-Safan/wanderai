"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Dynamically import Leaflet components to avoid SSR issues
const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });
const Polyline = dynamic(() => import("react-leaflet").then(mod => mod.Polyline), { ssr: false });

// Dynamically import useMap hook
const FitBounds = dynamic(() => 
  import("react-leaflet").then((mod) => {
    const { useMap } = mod;
    
    return ({ coordinates }: { coordinates: [number, number][] }) => {
      const map = useMap();
      
      useEffect(() => {
        if (typeof window === "undefined" || coordinates.length <= 1) return;
        
        const L = require("leaflet");
        const bounds = L.latLngBounds(coordinates);
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 });
      }, [map, coordinates]);
      
      return null;
    };
  }),
  { ssr: false }
);

interface Coordinate {
  lat: number;
  lng: number;
}

interface Activity {
  time: string;
  title: string;
  category: "food" | "culture" | "transport" | "adventure";
  description: string;
  coordinates?: Coordinate;
  priceEstimate: string;
}

interface ItineraryMapProps {
  activities: Activity[];
  className?: string;
}

export default function ItineraryMap({ activities, className = "" }: ItineraryMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Fix for default marker icons in Next.js (only on client)
    if (typeof window !== "undefined") {
      const L = require("leaflet");
      
      const iconRetinaUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png";
      const iconUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png";
      const shadowUrl = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png";
      
      const DefaultIcon = L.icon({
        iconUrl,
        iconRetinaUrl,
        shadowUrl,
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        tooltipAnchor: [16, -28],
        shadowSize: [41, 41],
      });
      
      L.Marker.prototype.options.icon = DefaultIcon;
    }
    
    setMounted(true);
  }, []);

  // Get coordinates from activities
  const coordinates = activities
    .filter((activity) => activity.coordinates)
    .map((activity) => [activity.coordinates!.lat, activity.coordinates!.lng] as [number, number]);

  // Calculate center - use average of all coordinates
  const center: [number, number] = coordinates.length > 0
    ? [
        coordinates.reduce((sum, coord) => sum + coord[0], 0) / coordinates.length,
        coordinates.reduce((sum, coord) => sum + coord[1], 0) / coordinates.length
      ]
    : [48.8566, 2.3522]; // Default to Paris

  if (!mounted) {
    return (
      <div className={`rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center ${className}`} style={{ height: '400px' }}>
        <p className="text-slate-400 text-sm">Loading map...</p>
      </div>
    );
  }

  if (coordinates.length === 0) {
    return (
      <div className={`rounded-2xl bg-slate-800/50 border border-slate-700 flex items-center justify-center ${className}`} style={{ height: '400px' }}>
        <p className="text-slate-400 text-sm">No location data available</p>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl overflow-hidden border border-white/10 shadow-xl ${className}`} style={{ height: '400px' }}>
      <MapContainer
        center={center}
        zoom={coordinates.length > 1 ? 11 : 13}
        style={{ height: "100%", width: "100%", zIndex: 0 }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Fit bounds component */}
        {coordinates.length > 1 && <FitBounds coordinates={coordinates} />}
        
        {/* Markers for each activity */}
        {activities.map((activity, index) => {
          if (!activity.coordinates) return null;
          
          const { lat, lng } = activity.coordinates;
          return (
            <Marker key={index} position={[lat, lng]}>
              <Popup>
                <div className="text-sm">
                  <p className="font-semibold text-slate-900 mb-1">{activity.title}</p>
                  <p className="text-slate-600 text-xs mb-1">{activity.time}</p>
                  <p className="text-slate-500 text-xs">{activity.description}</p>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Polyline connecting all activities */}
        {coordinates.length > 1 && (
          <Polyline
            positions={coordinates}
            pathOptions={{
              color: "#3b82f6",
              weight: 3,
              opacity: 0.7,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}

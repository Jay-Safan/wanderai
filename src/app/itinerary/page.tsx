"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Map,
  CalendarDays,
  Train,
  Plane,
  Clock,
  Wallet,
  ChevronRight,
  Landmark,
  UtensilsCrossed,
  Palette,
  Ship,
  Church,
  Footprints,
  TreePine,
  Castle,
  Mountain,
  Sparkles,
  Car,
  Umbrella,
  MapPin,
  Plus,
  Home,
  ChefHat,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Trip } from "@/lib/actions";
import { convertTripToRoadmapFromDestination, RoadmapItem } from "@/lib/tripToRoadmapConverter";
import { convertToRM, formatRM, extractCurrency } from "@/lib/currencyConverter";
import ItineraryMap from "@/components/ItineraryMap";
import SafetyWidget from "@/components/SafetyWidget";

type TabType = "roadmap" | "daily" | "food";

// Type definitions for roadmap items (extracted from RoadmapItem union type)
type CityItem = Extract<RoadmapItem, { type: "city" }>;
type TransportItem = Extract<RoadmapItem, { type: "transport" }>;

const iconMap: Record<string, React.ElementType> = {
  // Old icon names (for backward compatibility)
  landmark: Landmark,
  utensils: UtensilsCrossed,
  palette: Palette,
  ship: Ship,
  church: Church,
  footprints: Footprints,
  tree: TreePine,
  castle: Castle,
  train: Train,
  mountain: Mountain,
  sparkles: Sparkles,
  car: Car,
  umbrella: Umbrella,
  // New category-based icons
  food: UtensilsCrossed,
  culture: Landmark,
  transport: Train,
  adventure: Mountain,
};

// Type guard functions
function isCity(item: RoadmapItem): item is CityItem {
  return item.type === "city";
}

function isTransport(item: RoadmapItem): item is TransportItem {
  return item.type === "transport";
}

export default function ItineraryPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("roadmap");
  const cityRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [tripData, setTripData] = useState<Trip | null>(null);

  const handleCreateNew = () => {
    // Clear session storage
    if (typeof window !== "undefined") {
      sessionStorage.removeItem('generatedTrip');
    }
    // Navigate back to home
    router.push('/');
  };

  // Load trip data from sessionStorage - only AI generated, no mock data
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTrip = sessionStorage.getItem('generatedTrip');
      if (storedTrip) {
        try {
          const parsedTrip: Trip = JSON.parse(storedTrip);
          setTripData(parsedTrip);
        } catch (error) {
          console.error('Error parsing stored trip:', error);
          // If parsing fails, redirect to home to generate new trip
          router.push('/');
        }
      } else {
        // No generated trip - redirect to home to create one
        router.push('/');
      }
    }
  }, [router]);

  // Only proceed if we have trip data
  if (!tripData) {
    return null; // Will redirect via useEffect
  }

  // Generate roadmap from AI-generated trip data only
  const roadmap = convertTripToRoadmapFromDestination(tripData);
  const typedRoadmap = roadmap;
  const cities = typedRoadmap.filter(isCity);

  // Use real trip data
  const displayTitle = tripData.tripTitle;
  const displayDuration = `${tripData.duration} Days`;

  const scrollToCity = (cityId: string) => {
    setActiveTab("daily");
    // Find the day that belongs to this city and scroll to it
    if (tripData) {
      // Find first activity from this city (by matching city name in destination)
      const cityName = cityId.toLowerCase();
      const destinationList = tripData.destination.split(',').map(d => d.trim().toLowerCase());
      const cityIndex = destinationList.findIndex(d => d.includes(cityName) || cityName.includes(d));
      
      if (cityIndex >= 0) {
        // Estimate which day starts this city (distribute days evenly)
        const daysPerCity = Math.ceil(tripData.duration / destinationList.length);
        const targetDayIndex = cityIndex * daysPerCity;
        
        setTimeout(() => {
          // Scroll to the first day of this city in the daily view
          const dayElement = document.querySelector(`[data-day-index="${targetDayIndex}"]`);
          dayElement?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  };

  const getEstimatedBudget = (stats: { stay: string; food: string; activity: string }) => {
    // Extract numbers from RM formatted strings (e.g., "RM 1,234" -> 1234)
    const parseRM = (s: string) => parseInt(s.replace(/RM\s?/g, "").replace(/,/g, ""), 10) || 0;
    return parseRM(stats.stay) + parseRM(stats.food) + parseRM(stats.activity);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900">
      {/* Decorative Grid Background */}
      <div 
        className="fixed inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Header */}
      <header className="relative z-10 pt-8 pb-6 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Create New Button - Top Right */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex justify-end mb-4"
          >
            <motion.button
              onClick={handleCreateNew}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-4 py-2.5 bg-blue-600/90 hover:bg-blue-600 text-white rounded-lg shadow-lg shadow-blue-600/30 border border-blue-400/30 transition-all font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              Create New Itinerary
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
              {displayTitle}
            </h1>
            <div className="flex items-center justify-center gap-4 text-slate-300">
              <span className="flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                {displayDuration}
              </span>
              {tripData && (
                <>
                  <span className="text-slate-600">•</span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {tripData.destination}
                  </span>
                </>
              )}
            </div>
          </motion.div>

          {/* Tab Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex justify-center"
          >
            <div className="inline-flex p-1.5 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/10">
              <button
                onClick={() => setActiveTab("roadmap")}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  activeTab === "roadmap"
                    ? "bg-white text-slate-900 shadow-lg"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                <Map className="w-4 h-4" />
                Overview (Roadmap)
              </button>
              <button
                onClick={() => setActiveTab("daily")}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  activeTab === "daily"
                    ? "bg-white text-slate-900 shadow-lg"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                <CalendarDays className="w-4 h-4" />
                Daily Itinerary
              </button>
              <button
                onClick={() => setActiveTab("food")}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  activeTab === "food"
                    ? "bg-white text-slate-900 shadow-lg"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                <ChefHat className="w-4 h-4" />
                Food & Drinks
              </button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Content */}
      <main className="relative z-10 px-6 pb-16">
        {activeTab === "roadmap" ? (
          <RoadmapView 
            roadmap={typedRoadmap} 
            onCityClick={scrollToCity} 
            getEstimatedBudget={getEstimatedBudget}
            tripData={tripData}
          />
        ) : activeTab === "daily" ? (
          <DailyView tripData={tripData} cityRefs={cityRefs} />
        ) : (
          <FoodView tripData={tripData} />
        )}
      </main>
    </div>
  );
}

// ============================================
// ROADMAP VIEW
// ============================================

interface RoadmapViewProps {
  roadmap: RoadmapItem[];
  onCityClick: (cityId: string) => void;
  getEstimatedBudget: (stats: { stay: string; food: string; activity: string }) => number;
  tripData?: Trip | null;
}

function RoadmapView({ roadmap, onCityClick, getEstimatedBudget, tripData }: RoadmapViewProps) {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Desktop: Horizontal Timeline */}
      <div className="hidden lg:block">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative pt-8"
        >
          {/* Animated Path Background */}
          <svg
            className="absolute top-1/2 left-0 w-full h-4 -translate-y-1/2 overflow-visible"
            style={{ top: "180px" }}
          >
            <motion.path
              d={`M 50 10 ${roadmap.map((_, i) => `L ${50 + i * 280} 10`).join(" ")}`}
              stroke="url(#roadGradient)"
              strokeWidth="4"
              strokeDasharray="12 8"
              fill="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
            <defs>
              <linearGradient id="roadGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>

          {/* Roadmap Items */}
          <div className="flex items-start justify-center gap-0 pb-4">
            {roadmap.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.15, duration: 0.5 }}
              >
                {isCity(item) ? (
                  <CityCard
                    city={item}
                    onClick={() => onCityClick(item.id)}
                    estimatedBudget={getEstimatedBudget(item.stats)}
                    index={index}
                  />
                ) : (
                  <TransportConnector transport={item} />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Mobile: Vertical Timeline */}
      <div className="lg:hidden">
        <div className="relative">
          {/* Animated Vertical Line */}
          <motion.div
            className="absolute left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 rounded-full"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ originY: 0 }}
          />

          <div className="space-y-6 pl-16">
            {roadmap.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="relative"
              >
                {/* Node on timeline */}
                <motion.div
                  className={`absolute -left-16 top-4 w-12 h-12 rounded-full flex items-center justify-center ${
                    isCity(item)
                      ? "bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/30"
                      : "bg-slate-700 border-2 border-slate-600"
                  }`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1, type: "spring" }}
                >
                  {isCity(item) ? (
                    <MapPin className="w-5 h-5 text-white" />
                  ) : isTransport(item) && item.icon === "train" ? (
                    <Train className="w-5 h-5 text-slate-300" />
                  ) : (
                    <Plane className="w-5 h-5 text-slate-300" />
                  )}
                </motion.div>

                {isCity(item) ? (
                  <MobileCityCard
                    city={item}
                    onClick={() => onCityClick(item.id)}
                    estimatedBudget={getEstimatedBudget(item.stats)}
                  />
                ) : (
                  <MobileTransportCard transport={item} />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="mt-12 flex justify-center"
      >
        <div className="inline-flex items-center gap-6 px-6 py-3 bg-white/5 backdrop-blur-lg rounded-full border border-white/10 text-sm text-slate-400">
          <span className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-400" />
            Click a city to view details
          </span>
          <span className="flex items-center gap-2">
            <Train className="w-4 h-4 text-slate-400" />
            Transportation
          </span>
        </div>
      </motion.div>
    </div>
  );
}

// City Card (Desktop)
interface CityCardProps {
  city: CityItem;
  onClick: () => void;
  estimatedBudget: number;
  index: number;
}

function CityCard({ city, onClick, estimatedBudget }: CityCardProps) {
  // Use the image from city prop directly - it should already be fetched server-side
  // Only fetch if image looks like a fallback
  const [imageUrl, setImageUrl] = React.useState(city.image);
  
  React.useEffect(() => {
    // If image is a fallback/generic image, try to fetch a better one
    const isFallback = imageUrl.includes('photo-1488646953014') || 
                       imageUrl.includes('source.unsplash.com') ||
                       imageUrl.includes('photo-1469854523086');
    
    if (isFallback) {
      fetch(`/api/city-image?city=${encodeURIComponent(city.name)}`)
        .then(res => res.json())
        .then(data => {
          if (data.imageUrl && !data.error && !data.imageUrl.includes('source.unsplash.com')) {
            setImageUrl(data.imageUrl);
          }
        })
        .catch(err => {
          console.error('Error fetching city image:', err);
        });
    }
  }, [city.name, imageUrl]);
  
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.03, y: -5 }}
      whileTap={{ scale: 0.98 }}
      className="group relative w-64 text-left pb-2"
    >
      <div className="relative overflow-visible rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl">
        {/* Image */}
        <div className="relative h-40 overflow-hidden bg-slate-800 rounded-t-2xl">
          <img
            src={imageUrl}
            alt={city.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              // Fallback to default image if loading fails
              const target = e.target as HTMLImageElement;
              target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80';
            }}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Days Badge */}
          <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-slate-900">
            {city.days} Days
          </div>

          {/* Glow Effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />
        </div>

        {/* Content */}
        <div className="p-4 pb-5">
          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
            {city.name}
          </h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Wallet className="w-4 h-4" />
              <span className="text-sm">RM {estimatedBudget.toLocaleString('en-MY')}</span>
            </div>
            <div className="flex items-center gap-1 text-blue-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              View details
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Floating Marker - positioned at bottom with proper spacing */}
        <motion.div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 border-4 border-slate-900 shadow-lg z-10"
          animate={{ y: [0, -3, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
      </div>
    </motion.button>
  );
}

// Transport Connector (Desktop)
interface TransportConnectorProps {
  transport: TransportItem;
}

function TransportConnector({ transport }: TransportConnectorProps) {
  const Icon = transport.icon === "train" ? Train : Plane;

  return (
    <div className="flex flex-col items-center justify-center w-32 pt-24">
      {/* Transport Info Bubble */}
      <motion.div
        className="relative px-4 py-3 bg-slate-800/80 backdrop-blur-lg rounded-xl border border-slate-700 text-center mb-4"
        whileHover={{ scale: 1.05 }}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <Icon className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-medium text-white">{transport.cost}</span>
        </div>
        <div className="flex items-center justify-center gap-1 text-slate-400 text-xs">
          <Clock className="w-3 h-3" />
          {transport.duration}
        </div>

        {/* Connector dots */}
        <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-600" />
        <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-600" />
      </motion.div>

      {/* Dashed Line */}
      <motion.div
        className="w-full h-0.5 border-t-2 border-dashed border-slate-600"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      />
    </div>
  );
}

// Mobile City Card
interface MobileCityCardProps {
  city: CityItem;
  onClick: () => void;
  estimatedBudget: number;
}

function MobileCityCard({ city, onClick, estimatedBudget }: MobileCityCardProps) {
  // Use the image from city prop directly - it should already be fetched server-side
  const [imageUrl, setImageUrl] = React.useState(city.image);
  
  React.useEffect(() => {
    // If image is a fallback/generic image, try to fetch a better one
    const isFallback = imageUrl.includes('photo-1488646953014') || 
                       imageUrl.includes('source.unsplash.com') ||
                       imageUrl.includes('photo-1469854523086');
    
    if (isFallback) {
      fetch(`/api/city-image?city=${encodeURIComponent(city.name)}`)
        .then(res => res.json())
        .then(data => {
          if (data.imageUrl && !data.error && !data.imageUrl.includes('source.unsplash.com')) {
            setImageUrl(data.imageUrl);
          }
        })
        .catch(err => {
          console.error('Error fetching city image:', err);
        });
    }
  }, [city.name, imageUrl]);
  
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className="w-full text-left group"
    >
      <div className="overflow-hidden rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-xl">
        <div className="relative h-32 overflow-hidden bg-slate-800">
          <img
            src={imageUrl}
            alt={city.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback to default image if loading fails
              const target = e.target as HTMLImageElement;
              target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80';
            }}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute top-2 right-2 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-slate-900">
            {city.days} Days
          </div>
        </div>
        <div className="p-4">
          <h3 className="text-lg font-bold text-white mb-1">{city.name}</h3>
          <div className="flex items-center justify-between">
            <span className="text-slate-300 text-sm flex items-center gap-1.5">
              <Wallet className="w-4 h-4" />RM {estimatedBudget.toLocaleString('en-MY')}
            </span>
            <span className="text-blue-400 text-sm font-medium flex items-center gap-1">
              View <ChevronRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

// Mobile Transport Card
interface MobileTransportCardProps {
  transport: TransportItem;
}

function MobileTransportCard({ transport }: MobileTransportCardProps) {
  const Icon = transport.icon === "train" ? Train : Plane;

  return (
    <div className="py-2">
      <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 backdrop-blur-lg rounded-xl border border-slate-700">
        <Icon className="w-5 h-5 text-blue-400" />
        <div className="flex-1">
          <p className="text-sm font-medium text-white">{transport.mode}</p>
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {transport.duration}
            </span>
            <span>•</span>
            <span>{transport.cost}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================
// DAILY ITINERARY VIEW
// ============================================

interface DailyViewProps {
  tripData: Trip;
  cityRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}

function DailyView({ tripData, cityRefs }: DailyViewProps) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const selectedDay = tripData.days[selectedDayIndex];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Timeline (2/3 width on desktop) */}
        <div className="lg:col-span-2 space-y-12">
          {tripData.days.map((day, dayIndex) => {
            const dayActivities = day.activities;
            return (
              <motion.div
                key={dayIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: dayIndex * 0.1 }}
                className="relative"
                onClick={() => setSelectedDayIndex(dayIndex)}
              >
                {/* Day Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg">
                    {day.dayLabel}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{day.dayLabel}</h3>
                  </div>
                </div>

                {/* Activities */}
                <div className="ml-6 border-l-2 border-slate-700 pl-6 space-y-4">
                  {dayActivities.map((activity, actIndex) => {
                    const ActivityIcon = iconMap[activity.category] || Landmark;
                    return (
                      <motion.div
                        key={actIndex}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 + actIndex * 0.05 }}
                        className="relative group cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDayIndex(dayIndex);
                        }}
                      >
                        {/* Timeline Dot */}
                        <div className="absolute -left-[31px] top-3 w-4 h-4 rounded-full bg-slate-700 border-2 border-slate-600 group-hover:bg-blue-500 group-hover:border-blue-400 transition-colors" />
                        
                        <div className="p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-lg bg-slate-700/50 flex items-center justify-center shrink-0">
                              <ActivityIcon className="w-5 h-5 text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-4 mb-1">
                                <h4 className="font-semibold text-white truncate">
                                  {activity.title}
                                </h4>
                                <span className="text-sm font-medium text-emerald-400 shrink-0">
                                  {activity.priceEstimate === 'Free' || activity.priceEstimate === 'N/A' 
                                    ? activity.priceEstimate 
                                    : (() => {
                                        const { symbol, amount } = extractCurrency(activity.priceEstimate);
                                        const priceInRM = convertToRM(activity.priceEstimate);
                                        return `${symbol}${amount.toLocaleString()} (${formatRM(priceInRM)})`;
                                      })()}
                                </span>
                              </div>
                              <p className="text-sm text-slate-400 mb-2">
                                {activity.description}
                              </p>
                              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                <Clock className="w-3 h-3" />
                                {activity.time}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Right Column: Map & Safety Widget (1/3 width, sticky on desktop) */}
        <div className="lg:col-span-1">
          <div className="lg:sticky lg:top-24 space-y-6">
            {/* Map Widget */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="mb-3">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  {selectedDay?.dayLabel || "Day 1"} Route
                </h3>
                <p className="text-xs text-slate-400 mt-1">Interactive map showing today's activities</p>
              </div>
              <ItineraryMap activities={selectedDay?.activities || []} />
            </motion.div>

            {/* Safety Widget - Guardian Angel */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <SafetyWidget 
                safetyData={tripData.safetyData} 
                destination={tripData.destination}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// FOOD RECOMMENDATIONS VIEW
// ============================================

interface FoodViewProps {
  tripData: Trip;
}

function FoodView({ tripData }: FoodViewProps) {
  const [foodImages, setFoodImages] = React.useState<Record<string, string>>({});
  const foods = tripData.foodRecommendations || [];

  // Fetch images for each food item - use dedicated food image API
  React.useEffect(() => {
    foods.forEach((food) => {
      if (!foodImages[food.name]) {
        // Search specifically for the food/drink itself using the food image API
        fetch(`/api/food-image?food=${encodeURIComponent(food.name)}&type=${food.type}`)
          .then((res) => res.json())
          .then((data) => {
            if (data.imageUrl && !data.error) {
              setFoodImages((prev) => ({
                ...prev,
                [food.name]: data.imageUrl,
              }));
            }
          })
          .catch((err) => {
            console.error(`Error fetching image for ${food.name}:`, err);
          });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foods.length]);

  if (foods.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <ChefHat className="w-16 h-16 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">No food recommendations available for this trip.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h2 className="text-3xl font-bold text-white mb-2">Must-Try Food & Drinks</h2>
        <p className="text-slate-400">
          Top culinary recommendations for {tripData.destination}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {foods.map((food, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group relative bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden hover:border-white/20 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10"
          >
            {/* Image */}
            <div className="relative h-48 overflow-hidden">
              <img
                src={
                  foodImages[food.name] ||
                  (food.type === "food"
                    ? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"
                    : "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80")
                }
                alt={food.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src =
                    food.type === "food"
                      ? "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80"
                      : "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80";
                }}
                loading="lazy"
              />
              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
              
              {/* Type Badge */}
              <div className="absolute top-4 right-4">
                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md ${
                    food.type === "food"
                      ? "bg-orange-500/80 text-white"
                      : "bg-blue-500/80 text-white"
                  }`}
                >
                  {food.type === "food" ? "Food" : "Drink"}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                {food.type === "food" ? (
                  <UtensilsCrossed className="w-5 h-5 text-orange-400" />
                ) : (
                  <Sparkles className="w-5 h-5 text-blue-400" />
                )}
                {food.name}
              </h3>
              <p className="text-slate-300 leading-relaxed">{food.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

